package com.example.smart137.model;

import jakarta.persistence.*;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "users")
public class User {

    @Id
    @Column(length = 20)
    private String phoneNumber; // also used as id

    private String fullName;

    @Enumerated(EnumType.STRING)
    private Role role = Role.CITIZEN;

    private String password;
}
