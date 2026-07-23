package com.career.service;

import com.career.dto.CachedJobResult;
import com.career.dto.JobDto;
import com.career.dto.JobSearchHistoryDto;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.security.MessageDigest;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

@Service
public class JobService {

    @Value("${adzuna.app.id}")
    private String appId;

    @Value("${adzuna.app.key}")
    private String appKey;

    private static final int PER_PAGE = 50;
    private static final Duration CACHE_TTL = Duration.ofDays(7);
    private static final String CACHE_PREFIX = "jobs:search:";
    private static final String HISTORY_PREFIX = "jobs:history:";
    private static final int MAX_HISTORY_RETURNED = 8;

    @Autowired private RedisTemplate<String, Object> redisTemplate;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    

    public CachedJobResult searchJobs(
            String role,
            String skills,
            String location,
            List<String> jobTypes,
            int maxResults,
            int maxDaysOld,
            Long userId
    ) {
        String cacheKey = buildCacheKey(role, skills, location, jobTypes, maxResults, maxDaysOld);
        String historyKey = userId != null
                ? buildHistoryKey(userId, role, skills, location, maxDaysOld)
                : null;

        CachedEntry cached = readCache(cacheKey);
        if (cached != null) {
            // Cache hit — tie the history entry's expiry to the job cache's ACTUAL
            // remaining TTL, so history can never outlive the data it points to.
            if (historyKey != null) {
                Long remainingSeconds = redisTemplate.getExpire(cacheKey);
                Duration remainingTtl = (remainingSeconds != null && remainingSeconds > 0)
                        ? Duration.ofSeconds(remainingSeconds)
                        : CACHE_TTL;
                writeHistory(historyKey, role, skills, location, maxDaysOld, cached.fetchedAtEpochMillis, remainingTtl);
            }
            return new CachedJobResult(cached.jobs, true, cached.fetchedAtEpochMillis);
        }

        List<JobDto> freshJobs = fetchFromAdzuna(role, skills, location, jobTypes, maxResults, maxDaysOld);
        long now = System.currentTimeMillis();
        writeCache(cacheKey, freshJobs, now);

        if (historyKey != null) {
            writeHistory(historyKey, role, skills, location, maxDaysOld, now, CACHE_TTL);
        }

        return new CachedJobResult(freshJobs, false, now);
    }

    public List<JobSearchHistoryDto> getRecentSearches(Long userId) {
        if (userId == null) return List.of();

        Set<String> keys = redisTemplate.keys(HISTORY_PREFIX + userId + ":*");
        if (keys == null || keys.isEmpty()) return List.of();

        List<JobSearchHistoryDto> history = new ArrayList<>();
        for (String key : keys) {
            try {
                Object raw = redisTemplate.opsForValue().get(key);
                if (raw == null) continue; // expired between KEYS scan and GET — skip silently
                JobSearchHistoryDto dto = objectMapper.convertValue(raw, JobSearchHistoryDto.class);
                history.add(dto);
            } catch (Exception e) {
                System.out.println("Skipping unreadable history entry " + key + ": " + e.getMessage());
            }
        }

        history.sort(Comparator.comparingLong(JobSearchHistoryDto::getSavedAtEpochMillis).reversed());
        return history.size() > MAX_HISTORY_RETURNED ? history.subList(0, MAX_HISTORY_RETURNED) : history;
    }

    private void writeHistory(String historyKey, String role, String skills, String location,
            int maxDaysOld, long savedAt, Duration ttl) {
    		try {
    				String label = (role == null || role.isBlank() ? "Any role" : role)
    					+ (location != null && !location.isBlank() ? " in " + location : "");
    					JobSearchHistoryDto dto = new JobSearchHistoryDto(role, skills, location, String.valueOf(maxDaysOld), label, savedAt);
    					redisTemplate.opsForValue().set(historyKey, dto, ttl);
    		} catch (Exception e) {
    			System.out.println("Failed to write search history: " + e.getMessage());
    		}
    	}

    private List<JobDto> fetchFromAdzuna(
            String role, String skills, String location,
            List<String> jobTypes, int maxResults, int maxDaysOld
    ) {
        String keyword = String.join(" ", role, skills).trim();
        int safeMaxResults = Math.min(Math.max(maxResults, 1), 150);
        int pagesNeeded = (int) Math.ceil((double) safeMaxResults / PER_PAGE);

        List<JobDto> allJobs = new ArrayList<>();

        for (int page = 1; page <= pagesNeeded; page++) {
            UriComponentsBuilder builder = UriComponentsBuilder
                    .fromUriString("https://api.adzuna.com/v1/api/jobs/in/search/" + page)
                    .queryParam("app_id", appId)
                    .queryParam("app_key", appKey)
                    .queryParam("what", keyword)
                    .queryParam("where", location)
                    .queryParam("results_per_page", PER_PAGE)
                    .queryParam("max_days_old", maxDaysOld)
                    .queryParam("content-type", "application/json");

            if (jobTypes != null) {
                if (jobTypes.contains("full_time")) builder.queryParam("full_time", 1);
                if (jobTypes.contains("contract")) builder.queryParam("contract", 1);
            }

            String url = builder.toUriString();
            String rawJson;
            try {
                rawJson = restTemplate.getForObject(url, String.class);
            } catch (Exception e) {
                System.out.println("Adzuna call failed on page " + page + ": " + e.getMessage());
                break;
            }

            List<JobDto> pageJobs = parseResults(rawJson);
            if (pageJobs.isEmpty()) break;

            allJobs.addAll(pageJobs);
            if (allJobs.size() >= safeMaxResults) break;
        }

        return allJobs.size() > safeMaxResults ? allJobs.subList(0, safeMaxResults) : allJobs;
    }

    private List<JobDto> parseResults(String rawJson) {
        List<JobDto> jobs = new ArrayList<>();
        try {
            JsonNode root = objectMapper.readTree(rawJson);
            JsonNode results = root.get("results");
            if (results == null) return jobs;

            for (JsonNode r : results) {
                String role = r.path("title").asText("");
                String company = r.path("company").path("display_name").asText("");
                String location = r.path("location").path("display_name").asText("");
                String url = r.path("redirect_url").asText("");
                String description = r.path("description").asText("");
                String postedDate = r.path("created").asText("");
                String contractTime = r.path("contract_time").asText(null);
                String type = contractTime != null ? contractTime : "other";

                jobs.add(new JobDto(role, company, location, url, type, description, postedDate));
            }
        } catch (Exception e) {
            System.out.println("Failed to parse Adzuna response: " + e.getMessage());
        }
        return jobs;
    }

    private static class CachedEntry {
        List<JobDto> jobs;
        long fetchedAtEpochMillis;
    }

    @SuppressWarnings("unchecked")
    private CachedEntry readCache(String cacheKey) {
        try {
            Object raw = redisTemplate.opsForValue().get(cacheKey);
            if (raw == null) return null;

            java.util.Map<String, Object> map = (java.util.Map<String, Object>) raw;
            CachedEntry entry = new CachedEntry();
            entry.fetchedAtEpochMillis = ((Number) map.get("fetchedAtEpochMillis")).longValue();
            entry.jobs = objectMapper.convertValue(map.get("jobs"),
                    objectMapper.getTypeFactory().constructCollectionType(List.class, JobDto.class));
            return entry;
        } catch (Exception e) {
            System.out.println("Redis read failed, falling back to live fetch: " + e.getMessage());
            return null;
        }
    }

    private void writeCache(String cacheKey, List<JobDto> jobs, long fetchedAtEpochMillis) {
        try {
            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("jobs", jobs);
            map.put("fetchedAtEpochMillis", fetchedAtEpochMillis);
            redisTemplate.opsForValue().set(cacheKey, map, CACHE_TTL);
        } catch (Exception e) {
            System.out.println("Redis write failed, continuing without cache: " + e.getMessage());
        }
    }

    private String buildCacheKey(String role, String skills, String location,
                                  List<String> jobTypes, int maxResults, int maxDaysOld) {
        String rawKey = String.join("|",
                normalize(role), normalize(skills), normalize(location),
                jobTypes == null ? "" : String.join(",", jobTypes),
                String.valueOf(maxResults), String.valueOf(maxDaysOld)
        );
        return CACHE_PREFIX + sha256(rawKey);
    }

    private String buildHistoryKey(Long userId, String role, String skills, String location, int maxDaysOld) {
        String rawKey = String.join("|", normalize(role), normalize(skills), normalize(location), String.valueOf(maxDaysOld));
        return HISTORY_PREFIX + userId + ":" + sha256(rawKey);
    }

    private String normalize(String value) {
        return value == null ? "" : value.toLowerCase().trim();
    }

    private String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes());
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            return String.valueOf(input.hashCode());
        }
    }
}