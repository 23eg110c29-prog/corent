package com.example.demo.service;

import com.example.demo.entity.Property;
import com.example.demo.entity.User;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.PropertyRepository;
import com.example.demo.repository.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PropertyService {

    private static final Logger log = LoggerFactory.getLogger(PropertyService.class);

    @Autowired
    private PropertyRepository propertyRepository;

    @Autowired
    private UserRepository userRepository;

    public Property create(String phone, Property property) {
        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        property.setPostedBy(user);
        property.setAvailable(true);
        log.info("User {} listing property: {}", phone, property.getTitle());
        return propertyRepository.save(property);
    }

    public List<Property> getAll() {
        return propertyRepository.findByAvailableTrueOrderByCreatedAtDesc();
    }

    public Property getById(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + id));
    }

    public List<Property> getMyProperties(String phone) {
        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return propertyRepository.findByPostedByIdOrderByCreatedAtDesc(user.getId());
    }

    public List<Property> search(String city, String location, Integer minRent, Integer maxRent,
                                  String bhkType, String propertyType, String furnished) {
        return propertyRepository.searchProperties(city, location, minRent, maxRent, bhkType, propertyType, furnished);
    }

    public Property update(String phone, Long id, Property updates) {
        Property property = getById(id);
        if (!property.getPostedBy().getPhone().equals(phone)) {
            throw new BadRequestException("You can only update your own properties");
        }

        if (updates.getTitle() != null) property.setTitle(updates.getTitle());
        if (updates.getDescription() != null) property.setDescription(updates.getDescription());
        if (updates.getPropertyType() != null) property.setPropertyType(updates.getPropertyType());
        if (updates.getBhkType() != null) property.setBhkType(updates.getBhkType());
        if (updates.getRent() != null) property.setRent(updates.getRent());
        if (updates.getDeposit() != null) property.setDeposit(updates.getDeposit());
        if (updates.getArea() != null) property.setArea(updates.getArea());
        if (updates.getFurnished() != null) property.setFurnished(updates.getFurnished());
        if (updates.getLocation() != null) property.setLocation(updates.getLocation());
        if (updates.getCity() != null) property.setCity(updates.getCity());
        if (updates.getAddress() != null) property.setAddress(updates.getAddress());
        if (updates.getAmenities() != null) property.setAmenities(updates.getAmenities());
        if (updates.getContactPhone() != null) property.setContactPhone(updates.getContactPhone());
        if (updates.getContactName() != null) property.setContactName(updates.getContactName());
        if (updates.getImageUrl() != null) property.setImageUrl(updates.getImageUrl());
        if (updates.getAvailable() != null) property.setAvailable(updates.getAvailable());

        return propertyRepository.save(property);
    }

    public void delete(String phone, Long id) {
        Property property = getById(id);
        if (!property.getPostedBy().getPhone().equals(phone)) {
            throw new BadRequestException("You can only delete your own properties");
        }
        propertyRepository.deleteById(id);
        log.info("User {} deleted property ID: {}", phone, id);
    }
}
