package com.kurilabo.portfolio.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record UpdateNailSetRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 8) List<UUID> tagIds,
        UUID clientId,
        UUID appointmentId,
        @DecimalMin(value = "0.00") @Digits(integer = 8, fraction = 2) BigDecimal standalonePrice
) {
}
