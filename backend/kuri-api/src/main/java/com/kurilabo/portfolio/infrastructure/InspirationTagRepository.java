package com.kurilabo.portfolio.infrastructure;

import com.kurilabo.portfolio.domain.InspirationTag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InspirationTagRepository extends JpaRepository<InspirationTag, UUID> {
    List<InspirationTag> findAllByOrderByNameAsc();
    List<InspirationTag> findByActiveTrueOrderByNameAsc();
    Optional<InspirationTag> findByNormalizedName(String normalizedName);

    @Query(value = "select count(*) from nail_set_tag where tag_id = :tagId", nativeQuery = true)
    long countUsage(@Param("tagId") UUID tagId);
}
