package com.up2dra.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.up2dra.entity.ModelEntity;
import com.up2dra.repository.ModelRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ModelController.class)
class ModelControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ModelRepository modelRepository;

    @Test
    void listModelsReturnsSavedItems() throws Exception {
        ModelEntity item = new ModelEntity();
        item.setId(1L);
        item.setName("DeepLabV3+_MobileNetV2");
        item.setArchitecture("DeepLabV3+ / MobileNetV2");
        item.setMethodType("SOURCE_BASELINE");
        when(modelRepository.findAll()).thenReturn(List.of(item));

        mockMvc.perform(get("/api/v1/models"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("DeepLabV3+_MobileNetV2"));
    }

    @Test
    void createModelValidatesAndReturnsCreated() throws Exception {
        ModelEntity saved = new ModelEntity();
        saved.setId(2L);
        saved.setName("UP2D_Net");
        saved.setArchitecture("DeepLabV3+ / MobileNetV2");
        saved.setMethodType("UP2D");
        when(modelRepository.save(any(ModelEntity.class))).thenReturn(saved);

        mockMvc.perform(post("/api/v1/models")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "UP2D_Net",
                                  "architecture": "DeepLabV3+ / MobileNetV2",
                                  "methodType": "UP2D"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.methodType").value("UP2D"));
    }

    @Test
    void createModelRejectsBlankFields() throws Exception {
        mockMvc.perform(post("/api/v1/models")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "",
                                  "architecture": "DUNet",
                                  "methodType": "COMPARISON"
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getAndDeleteMissingModelReturnNotFound() throws Exception {
        when(modelRepository.findById(99L)).thenReturn(Optional.empty());
        when(modelRepository.existsById(99L)).thenReturn(false);

        mockMvc.perform(get("/api/v1/models/99"))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/v1/models/99"))
                .andExpect(status().isNotFound());
    }
}
