package com.example.demo.repository;

import com.example.demo.entity.InterestRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InterestRequestRepository extends JpaRepository<InterestRequest, Long> {
    List<InterestRequest> findBySenderIdOrderByCreatedAtDesc(Long senderId);
    List<InterestRequest> findByReceiverIdOrderByCreatedAtDesc(Long receiverId);
    boolean existsBySenderIdAndListingTypeAndListingId(Long senderId, String listingType, Long listingId);

    @Query("SELECT COUNT(r) > 0 FROM InterestRequest r WHERE r.sender.id = :sid AND r.receiver.id = :rid AND r.listingType = 'match' AND r.status = 'PENDING'")
    boolean existsPendingMatchRequest(@Param("sid") Long senderId, @Param("rid") Long receiverId);

    @Query("SELECT COUNT(r) > 0 FROM InterestRequest r WHERE r.status = 'ACCEPTED' AND ((r.sender.id = :a AND r.receiver.id = :b) OR (r.sender.id = :b AND r.receiver.id = :a))")
    boolean existsAcceptedBetweenUsers(@Param("a") Long a, @Param("b") Long b);

    @Query("SELECT CASE WHEN r.sender.id = :uid THEN r.receiver.id ELSE r.sender.id END FROM InterestRequest r WHERE r.status = 'ACCEPTED' AND (r.sender.id = :uid OR r.receiver.id = :uid)")
    List<Long> findAcceptedInterestPartnerIds(@Param("uid") Long userId);
}
