package com.up2dra.controller;

import com.up2dra.entity.ModelEntity;
import com.up2dra.repository.ModelRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/models")
@CrossOrigin(origins = "*")
public class ModelController {

    private final ModelRepository modelRepository;

    public ModelController(ModelRepository modelRepository) {
        this.modelRepository = modelRepository;
    }

    @GetMapping
    public List<ModelEntity> listModels() {
        return modelRepository.findAll();
    }

    @GetMapping("/{id}")
    public ModelEntity getModel(@PathVariable Long id) {
        return modelRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Model not found: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ModelEntity createModel(@Valid @RequestBody ModelEntity request) {
        request.setId(null);
        return modelRepository.save(request);
    }

    @PutMapping("/{id}")
    public ModelEntity updateModel(@PathVariable Long id, @Valid @RequestBody ModelEntity request) {
        ModelEntity existing = modelRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Model not found: " + id));
        existing.setName(request.getName());
        existing.setArchitecture(request.getArchitecture());
        existing.setMethodType(request.getMethodType());
        existing.setCodeVersion(request.getCodeVersion());
        existing.setCheckpointPath(request.getCheckpointPath());
        return modelRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteModel(@PathVariable Long id) {
        if (!modelRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Model not found: " + id);
        }
        modelRepository.deleteById(id);
    }
}
