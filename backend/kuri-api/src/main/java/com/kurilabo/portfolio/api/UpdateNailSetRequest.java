package com.kurilabo.portfolio.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record UpdateNailSetRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 8) List<UUID> tagIds,
        UUID clientId,
        UUID appointmentId
) {
}
