package com.aiassistant.studyassistant.dto;

/** Public profile fields returned to the signed-in frontend. */
public record UserProfileResponse(String id, String username, String email) {
}
