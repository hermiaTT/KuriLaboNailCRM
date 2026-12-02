package com.kurilabo.portfolio.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "inspiration_tag")
public class InspirationTag {

    @Id
    private UUID id;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(name = "normalized_name", nullable = false, unique = true, length = 60)
    private String normalizedName;

    @Column(nullable = false)
    private boolean active;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected InspirationTag() {
    }

    public InspirationTag(UUID id, String name, String normalizedName, Instant now) {
        this.id = id;
        this.name = name;
        this.normalizedName = normalizedName;
        this.active = true;
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void update(String name, String normalizedName, boolean active, Instant now) {
        this.name = name;
        this.normalizedName = normalizedName;
        this.active = active;
        this.updatedAt = now;
    }

    public UUID getId() { return id; }
    public String getName() { return name; }
    public String getNormalizedName() { return normalizedName; }
    public boolean isActive() { return active; }
}
