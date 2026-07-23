package com.career.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.career.dto.LoginRequest;
import com.career.model.User;
import com.career.repository.UserRepository;
import com.career.service.UserService;

@RestController



@CrossOrigin(origins = { "http://localhost:5174", "${frontend.url}","http://localhost:5173"})
//@RequestMapping("/api/auth/")
	public class UserController {
	
	 @Autowired
	    private AuthenticationManager authenticationManager;
	    @Autowired
	    private UserService userService;

	    @Autowired
	    private UserRepository repo;
	    @PostMapping("/signup")
	    public User registerUser(@RequestBody User user) {
	    	System.out.println(user.toString());
	        return userService.registerUser(user);
	    }
	    @PostMapping("/login")
	    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

	        authenticationManager.authenticate(
	                new UsernamePasswordAuthenticationToken(
	                        request.getEmail(),
	                        request.getPassword()
	                )
	        );

	        User user = repo.findByEmail(request.getEmail());

	        return ResponseEntity.ok(Map.of(
	                "id", user.getId(),
	                "name", user.getName(),
	                "email", user.getEmail()
	        ));
	    }


	    @GetMapping("/{id}")
	    public User getUserById(@PathVariable Long id) {
	        return userService.getUserById(id);
	    }

	    @GetMapping("/email/{email}")
	    public User getUserByEmail(@PathVariable String email) {
	        return userService.getUserByEmail(email);
	    }
	}

