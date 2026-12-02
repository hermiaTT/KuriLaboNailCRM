package com.kurilabo.portfolio.domain;

import com.kurilabo.appointment.domain.Appointment;
import com.kurilabo.auth.domain.AppUser;
import com.kurilabo.user.domain.Client;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import org.hibernate.annotations.BatchSize;

import java.time.Instant;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "nail_set")
public class NailSet {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id")
    private Client client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;

    private String title;

    @Column(name = "standalone_price", precision = 10, scale = 2)
    private BigDecimal standalonePrice;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "nail_set_tag",
            joinColumns = @JoinColumn(name = "nail_set_id"),
            inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    @OrderBy("name asc")
    @BatchSize(size = 50)
    private Set<InspirationTag> tags = new LinkedHashSet<>();

    @Column(nullable = false)
    private boolean published;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by", nullable = false)
    private AppUser createdBy;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "nailSet", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder asc")
    private List<NailSetMedia> media = new ArrayList<>();

    protected NailSet() {
    }

    public NailSet(
            UUID id,
            Client client,
            Appointment appointment,
            String title,
            BigDecimal standalonePrice,
            Collection<InspirationTag> tags,
            AppUser createdBy,
            Instant now
    ) {
        this.id = id;
        this.client = client;
        this.appointment = appointment;
        this.title = title;
        this.standalonePrice = appointment == null ? standalonePrice : null;
        this.tags.addAll(tags);
        this.published = true;
        this.createdBy = createdBy;
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void addMedia(MediaAsset asset, int displayOrder) {
        media.add(new NailSetMedia(UUID.randomUUID(), this, asset, displayOrder));
    }

    public void updateDetailsAndLink(
            Client client,
            Appointment appointment,
            String title,
            BigDecimal standalonePrice,
            Collection<InspirationTag> tags,
            Instant now
    ) {
        this.client = client;
        this.appointment = appointment;
        this.title = title;
        this.standalonePrice = appointment == null ? standalonePrice : null;
        this.tags.clear();
        this.tags.addAll(tags);
        this.updatedAt = now;
    }

    public UUID getId() { return id; }
    public Client getClient() { return client; }
    public Appointment getAppointment() { return appointment; }
    public String getTitle() { return title; }
    public BigDecimal getStandalonePrice() { return standalonePrice; }
    public Set<InspirationTag> getTags() { return tags; }
    public Instant getCreatedAt() { return createdAt; }
    public List<NailSetMedia> getMedia() { return media; }
}
