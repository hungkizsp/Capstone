package com.up2dra.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.up2dra.entity.DatasetEntity;
import com.up2dra.repository.DatasetRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(DatasetController.class)
class DatasetControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DatasetRepository datasetRepository;

    @Test
    void listDatasetsReturnsSavedItems() throws Exception {
        DatasetEntity item = new DatasetEntity();
        item.setId(1L);
        item.setName("REFUGE");
        item.setDomainRole("SOURCE");
        item.setProtocolType("BOTH");
        item.setRootPath("Datasets/REFUGE");
        item.setImageCount(1200);
        when(datasetRepository.findAll()).thenReturn(List.of(item));

        mockMvc.perform(get("/api/v1/datasets"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("REFUGE"))
                .andExpect(jsonPath("$[0].imageCount").value(1200));
    }

    @Test
    void createDatasetValidatesAndReturnsCreated() throws Exception {
        DatasetEntity saved = new DatasetEntity();
        saved.setId(2L);
        saved.setName("Drishti-GS");
        saved.setDomainRole("TARGET_ADAPT");
        saved.setProtocolType("BOTH");
        saved.setRootPath("Datasets/Drishti-GS");
        saved.setImageCount(50);
        when(datasetRepository.save(any(DatasetEntity.class))).thenReturn(saved);

        mockMvc.perform(post("/api/v1/datasets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Drishti-GS",
                                  "domainRole": "TARGET_ADAPT",
                                  "protocolType": "BOTH",
                                  "rootPath": "Datasets/Drishti-GS",
                                  "imageCount": 50
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.name").value("Drishti-GS"));
    }

    @Test
    void createDatasetRejectsMissingRequiredFields() throws Exception {
        mockMvc.perform(post("/api/v1/datasets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getAndDeleteMissingDatasetReturnNotFound() throws Exception {
        when(datasetRepository.findById(99L)).thenReturn(Optional.empty());
        when(datasetRepository.existsById(99L)).thenReturn(false);

        mockMvc.perform(get("/api/v1/datasets/99"))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/v1/datasets/99"))
                .andExpect(status().isNotFound());
    }
}
