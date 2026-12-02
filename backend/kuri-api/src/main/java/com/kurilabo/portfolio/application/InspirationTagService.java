package com.kurilabo.portfolio.application;

import com.kurilabo.portfolio.api.InspirationTagRequest;
import com.kurilabo.portfolio.api.InspirationTagResponse;
import com.kurilabo.portfolio.domain.InspirationTag;
import com.kurilabo.portfolio.infrastructure.InspirationTagRepository;
import com.kurilabo.shared.error.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class InspirationTagService {
    private final InspirationTagRepository repository;
    private final Clock clock;

    public InspirationTagService(InspirationTagRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<InspirationTagResponse> list(boolean includeArchived) {
        List<InspirationTag> tags = includeArchived
                ? repository.findAllByOrderByNameAsc()
                : repository.findByActiveTrueOrderByNameAsc();
        return tags.stream().map(tag -> InspirationTagResponse.from(tag, repository.countUsage(tag.getId()))).toList();
    }

    @Transactional
    public InspirationTagResponse create(InspirationTagRequest request) {
        String name = request.name().trim();
        String normalized = normalize(name);
        repository.findByNormalizedName(normalized).ifPresent(existing -> {
            throw new ApiException(HttpStatus.CONFLICT, "That tag already exists.");
        });
        InspirationTag tag = repository.save(new InspirationTag(UUID.randomUUID(), name, normalized, clock.instant()));
        return InspirationTagResponse.from(tag, 0);
    }

    @Transactional
    public InspirationTagResponse update(UUID id, InspirationTagRequest request) {
        InspirationTag tag = get(id);
        String name = request.name().trim();
        String normalized = normalize(name);
        repository.findByNormalizedName(normalized)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> { throw new ApiException(HttpStatus.CONFLICT, "That tag already exists."); });
        tag.update(name, normalized, request.active() == null ? tag.isActive() : request.active(), clock.instant());
        return InspirationTagResponse.from(tag, repository.countUsage(id));
    }

    @Transactional
    public void delete(UUID id) {
        InspirationTag tag = get(id);
        if (repository.countUsage(id) > 0) {
            throw new ApiException(HttpStatus.CONFLICT, "Tags in use must be archived instead of deleted.");
        }
        repository.delete(tag);
    }

    private InspirationTag get(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Tag was not found."));
    }

    private String normalize(String name) {
        return name.toLowerCase(Locale.ROOT);
    }
}
