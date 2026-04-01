package com.example.demo.service;

import com.example.demo.entity.RoomVacancy;
import com.example.demo.entity.User;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.RoomVacancyRepository;
import com.example.demo.repository.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RoomVacancyService {

    private static final Logger log = LoggerFactory.getLogger(RoomVacancyService.class);

    @Autowired
    private RoomVacancyRepository vacancyRepository;

    @Autowired
    private UserRepository userRepository;

    public RoomVacancy create(String phone, RoomVacancy vacancy) {
        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        vacancy.setPostedBy(user);
        vacancy.setActive(true);
        log.info("User {} posting vacancy: {}", phone, vacancy.getTitle());
        return vacancyRepository.save(vacancy);
    }

    public List<RoomVacancy> getAll() {
        return vacancyRepository.findByActiveTrueOrderByCreatedAtDesc();
    }

    public RoomVacancy getById(Long id) {
        return vacancyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vacancy not found with ID: " + id));
    }

    public List<RoomVacancy> getMyVacancies(String phone) {
        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return vacancyRepository.findByPostedByIdOrderByCreatedAtDesc(user.getId());
    }

    public List<RoomVacancy> search(String location, Integer minRent, Integer maxRent,
                                     String roomType, String genderPreference) {
        return vacancyRepository.searchVacancies(location, minRent, maxRent, roomType, genderPreference);
    }

    public RoomVacancy update(String phone, Long id, RoomVacancy updates) {
        RoomVacancy vacancy = getById(id);
        if (!vacancy.getPostedBy().getPhone().equals(phone)) {
            throw new BadRequestException("You can only update your own vacancies");
        }

        if (updates.getTitle() != null) vacancy.setTitle(updates.getTitle());
        if (updates.getDescription() != null) vacancy.setDescription(updates.getDescription());
        if (updates.getLocation() != null) vacancy.setLocation(updates.getLocation());
        if (updates.getRent() != null) vacancy.setRent(updates.getRent());
        if (updates.getVacancyCount() != null) vacancy.setVacancyCount(updates.getVacancyCount());
        if (updates.getRoomType() != null) vacancy.setRoomType(updates.getRoomType());
        if (updates.getFurnished() != null) vacancy.setFurnished(updates.getFurnished());
        if (updates.getFoodPreference() != null) vacancy.setFoodPreference(updates.getFoodPreference());
        if (updates.getSmoking() != null) vacancy.setSmoking(updates.getSmoking());
        if (updates.getDrinking() != null) vacancy.setDrinking(updates.getDrinking());
        if (updates.getGenderPreference() != null) vacancy.setGenderPreference(updates.getGenderPreference());
        if (updates.getContactPhone() != null) vacancy.setContactPhone(updates.getContactPhone());
        if (updates.getImageUrl() != null) vacancy.setImageUrl(updates.getImageUrl());
        if (updates.getActive() != null) vacancy.setActive(updates.getActive());

        return vacancyRepository.save(vacancy);
    }

    public void delete(String phone, Long id) {
        RoomVacancy vacancy = getById(id);
        if (!vacancy.getPostedBy().getPhone().equals(phone)) {
            throw new BadRequestException("You can only delete your own vacancies");
        }
        vacancyRepository.deleteById(id);
        log.info("User {} deleted vacancy ID: {}", phone, id);
    }
}
