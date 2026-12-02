package com.kurilabo.portfolio.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record InspirationTagRequest(
        @NotBlank @Size(max = 60) String name,
        Boolean active
) {
}
