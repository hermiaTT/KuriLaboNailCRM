package com.kurilabo.portfolio.api;

import com.kurilabo.portfolio.domain.InspirationTag;

import java.util.UUID;

public record InspirationTagResponse(UUID id, String name, boolean active, long usageCount) {
    public static InspirationTagResponse from(InspirationTag tag, long usageCount) {
        return new InspirationTagResponse(tag.getId(), tag.getName(), tag.isActive(), usageCount);
    }
}
