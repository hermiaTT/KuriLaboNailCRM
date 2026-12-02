package com.kurilabo.portfolio.api;

import com.kurilabo.portfolio.domain.NailSet;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AdminNailSetResponse(
        UUID id,
        UUID clientId,
        UUID appointmentId,
        String title,
        List<NailSetResponse.TagResponse> tags,
        Instant createdAt,
        boolean favorited,
        List<NailSetResponse.NailSetImageResponse> images,
        BigDecimal displayedPrice,
        PriceSource priceSource,
        boolean priceEditable
) {
    public enum PriceSource { APPOINTMENT, NAIL_SET, NONE }

    public static AdminNailSetResponse from(NailSet nailSet) {
        NailSetResponse base = NailSetResponse.from(nailSet, false);
        boolean linkedToAppointment = nailSet.getAppointment() != null;
        BigDecimal price = linkedToAppointment
                ? nailSet.getAppointment().getFinalPrice()
                : nailSet.getStandalonePrice();
        PriceSource source = linkedToAppointment
                ? PriceSource.APPOINTMENT
                : price == null ? PriceSource.NONE : PriceSource.NAIL_SET;
        return new AdminNailSetResponse(
                base.id(), base.clientId(), base.appointmentId(), base.title(), base.tags(),
                base.createdAt(), base.favorited(), base.images(), price, source, !linkedToAppointment
        );
    }
}
