package com.career.dto;

import java.util.List;

public class CachedJobResult {
    private List<JobDto> jobs;
    private boolean fromCache;
    private long fetchedAtEpochMillis;

    public CachedJobResult() {}

    public CachedJobResult(List<JobDto> jobs, boolean fromCache, long fetchedAtEpochMillis) {
        this.jobs = jobs;
        this.fromCache = fromCache;
        this.fetchedAtEpochMillis = fetchedAtEpochMillis;
    }

    public List<JobDto> getJobs() { return jobs; }
    public boolean isFromCache() { return fromCache; }
    public long getFetchedAtEpochMillis() { return fetchedAtEpochMillis; }
}