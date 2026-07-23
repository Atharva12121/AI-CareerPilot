package com.career.enums;

public enum TestStatus {
    IN_PROGRESS,
    COMPLETED,
    ABANDONED,           // left behind — timeout or explicit leave
    TERMINATED_CHEATING  // auto-submitted after exceeding violation limit
}
