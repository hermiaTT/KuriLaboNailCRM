package com.kurilabo.portfolio.api;

import com.kurilabo.portfolio.application.InspirationTagService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/inspiration-tags")
public class AdminInspirationTagController {
    private final InspirationTagService service;

    public AdminInspirationTagController(InspirationTagService service) {
        this.service = service;
    }

    @GetMapping
    List<InspirationTagResponse> list(@RequestParam(defaultValue = "true") boolean includeArchived) {
        return service.list(includeArchived);
    }

    @PostMapping
    InspirationTagResponse create(@Valid @RequestBody InspirationTagRequest request) {
        return service.create(request);
    }

    @PutMapping("/{tagId}")
    InspirationTagResponse update(@PathVariable UUID tagId, @Valid @RequestBody InspirationTagRequest request) {
        return service.update(tagId, request);
    }

    @DeleteMapping("/{tagId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID tagId) {
        service.delete(tagId);
    }
}
