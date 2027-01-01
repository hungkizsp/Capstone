package com.up2dra.controller;

import com.up2dra.entity.DatasetEntity;
import com.up2dra.repository.DatasetRepository;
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
@RequestMapping("/api/v1/datasets")
@CrossOrigin(origins = "*")
public class DatasetController {

    private final DatasetRepository datasetRepository;

    public DatasetController(DatasetRepository datasetRepository) {
        this.datasetRepository = datasetRepository;
    }

    @GetMapping
    public List<DatasetEntity> listDatasets() {
        return datasetRepository.findAll();
    }

    @GetMapping("/{id}")
    public DatasetEntity getDataset(@PathVariable Long id) {
        return datasetRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Dataset not found: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DatasetEntity createDataset(@Valid @RequestBody DatasetEntity request) {
        request.setId(null);
        return datasetRepository.save(request);
    }

    @PutMapping("/{id}")
    public DatasetEntity updateDataset(@PathVariable Long id, @Valid @RequestBody DatasetEntity request) {
        DatasetEntity existing = datasetRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Dataset not found: " + id));
        existing.setName(request.getName());
        existing.setDomainRole(request.getDomainRole());
        existing.setProtocolType(request.getProtocolType());
        existing.setRootPath(request.getRootPath());
        existing.setManifestPath(request.getManifestPath());
        existing.setImageCount(request.getImageCount() != null ? request.getImageCount() : 0);
        existing.setLicenseNote(request.getLicenseNote());
        existing.setIsVerified(request.getIsVerified() != null ? request.getIsVerified() : false);
        return datasetRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDataset(@PathVariable Long id) {
        if (!datasetRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Dataset not found: " + id);
        }
        datasetRepository.deleteById(id);
    }
}
