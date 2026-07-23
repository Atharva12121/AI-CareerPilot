package com.career.service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.career.model.User;
import com.career.repository.UserRepository;
import com.career.security.UserDetailsImpliments;

@Service
public class MyUserDetails implements UserDetailsService  {
        @Autowired
        private UserRepository repo;

        @Override
        public UserDetails loadUserByUsername(String email)
                throws UsernameNotFoundException {

            User user = repo.findByEmail(email);

            if (user == null) {
                throw new UsernameNotFoundException("User not found");
            }

            return new UserDetailsImpliments(user);
        }
    }


