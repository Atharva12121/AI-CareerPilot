package com.career.service;

import com.career.model.User;

public interface UserService {

    User registerUser(User user);

    User getUserById(Long id);

    User getUserByEmail(String email);

	User loginUser(String email, String password);
    
}

