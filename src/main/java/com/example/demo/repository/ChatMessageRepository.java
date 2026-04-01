package com.example.demo.repository;

import com.example.demo.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    @Query("SELECT m FROM ChatMessage m WHERE " +
           "(m.sender.id = :u1 AND m.receiver.id = :u2) OR " +
           "(m.sender.id = :u2 AND m.receiver.id = :u1) " +
           "ORDER BY m.timestamp ASC")
    List<ChatMessage> findConversation(@Param("u1") Long user1Id, @Param("u2") Long user2Id);

    @Query("SELECT DISTINCT m.receiver.id FROM ChatMessage m WHERE m.sender.id = :userId " +
           "UNION " +
           "SELECT DISTINCT m.sender.id FROM ChatMessage m WHERE m.receiver.id = :userId")
    List<Long> findUserContactIds(@Param("userId") Long userId);

    @Query("SELECT COUNT(m) > 0 FROM ChatMessage m WHERE (m.sender.id = :a AND m.receiver.id = :b) OR (m.sender.id = :b AND m.receiver.id = :a)")
    boolean existsAnyMessageBetween(@Param("a") Long a, @Param("b") Long b);
}
