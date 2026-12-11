
package com.nova.backend.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.nova.backend.entity.AIChatHistory;
import com.nova.backend.entity.CareerRoadmap;
import com.nova.backend.entity.SkillGapAnalysis;
import com.nova.backend.entity.User;

import com.nova.backend.repository.AIChatHistoryRepository;
import com.nova.backend.repository.CareerRoadmapRepository;
import com.nova.backend.repository.SkillGapAnalysisRepository;
import com.nova.backend.repository.UserRepository;

@Service
public class AIChatService {

    private static final String GEMINI_API_URL =
            "https://generativelanguage.googleapis.com/v1beta/interactions";

    private static final String GEMINI_MODEL = "gemini-3.5-flash-lite";

    private static final String UNAVAILABLE_MESSAGE =
            "I'm sorry, I couldn't generate an answer to your question right now, "
            + "and I couldn't find a sufficiently relevant answer in your saved chat history. "
            + "Please try again later when the AI service is available.";

    private static final Pattern WORD_PATTERN =
            Pattern.compile("[a-zA-Z0-9+#.]+");

    /*
     * Common words that do not help identify the actual topic.
     * Each element must be unique because Set.of() rejects duplicates.
     */
    private static final Set<String> STOP_WORDS = Set.of(
            "a", "an", "the", "is", "are", "was", "were", "be", "been",
            "being", "am", "do", "does", "did", "have", "has", "had",
            "i", "me", "my", "mine", "you", "your", "yours", "we", "our",
            "they", "their", "he", "she", "it", "this", "that", "these",
            "those", "what", "which", "who", "whom", "when", "where",
            "why", "how", "can", "could", "would", "should", "will",
            "shall", "may", "might", "must", "to", "of", "for", "from",
            "in", "on", "at", "by", "with", "about", "and", "or", "but",
            "if", "then", "than", "so", "please", "tell", "give",
            "explain", "help", "want", "need", "like", "know", "learn",
            "hi", "hello", "hey", "hii", "thanks", "thank",
            "good", "morning", "afternoon", "evening", "night",
            "kaise", "ho", "hai", "hain", "kya", "batao", "mujhe",
            "mera", "meri", "mere", "aap", "apka", "aur", "ke",
            "ki", "ka", "ko", "se", "mein", "main", "ye", "woh",
            "chahiye", "kar", "karo", "kese", "kripya"
    );

    /*
     * Greetings and small-talk messages should not use saved-answer fallback.
     */
    private static final Set<String> GREETINGS = Set.of(
            "hi", "hii", "hello", "hey", "hey there",
            "good morning", "good afternoon", "good evening",
            "good night", "how are you", "how are you doing",
            "kaise ho", "kaise hain", "kya haal hai",
            "thank you", "thanks", "ok", "okay", "bye", "goodbye"
    );

    private final AIChatHistoryRepository aiChatHistoryRepository;
    private final SkillGapAnalysisRepository skillGapAnalysisRepository;
    private final CareerRoadmapRepository careerRoadmapRepository;
    private final UserRepository userRepository;

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public AIChatService(
            AIChatHistoryRepository aiChatHistoryRepository,
            SkillGapAnalysisRepository skillGapAnalysisRepository,
            CareerRoadmapRepository careerRoadmapRepository,
            UserRepository userRepository) {

        this.aiChatHistoryRepository = aiChatHistoryRepository;
        this.skillGapAnalysisRepository = skillGapAnalysisRepository;
        this.careerRoadmapRepository = careerRoadmapRepository;
        this.userRepository = userRepository;

        this.objectMapper = new ObjectMapper();

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    /*
     * Process a message, generate a response and save the conversation.
     */
    public AIChatHistory chat(AIChatHistory chat) {

        if (chat == null) {
            throw new IllegalArgumentException("Chat cannot be null.");
        }

        String message = chat.getUserMessage();

        if (message == null || message.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Please enter a question before sending.");
        }

        message = message.trim();
        chat.setUserMessage(message);

        String response = getPersonalizedResponse(
                chat.getUserId(), message);

        if (response == null || response.isBlank()) {
            response = generateGeminiResponse(message);
        }

        if (response == null || response.isBlank()) {
            response = findRelevantSavedAnswer(
                    chat.getUserId(), message);
        }

        if (response == null || response.isBlank()) {
            response = UNAVAILABLE_MESSAGE;
        }

        chat.setAiResponse(response);

        return aiChatHistoryRepository.save(chat);
    }

    /*
     * Retrieve saved chat history.
     */
    public List<AIChatHistory> getUserChats(Long userId) {
        return aiChatHistoryRepository.findByUserId(userId);
    }

    /*
     * Return personalized results from the user's existing Skillvexa data.
     */
    private String getPersonalizedResponse(Long userId, String message) {

        String text = message.toLowerCase(Locale.ROOT).trim();

        if (containsAny(text,
                "my skill gap",
                "my missing skills",
                "my skill gap analysis",
                "skills i lack",
                "skills am i missing")) {

            if (userId == null) {
                return "I could not identify your account. Please log in again.";
            }

            List<SkillGapAnalysis> analyses =
                    skillGapAnalysisRepository.findByUserId(userId);

            if (analyses == null || analyses.isEmpty()) {
                return "I couldn't find a saved Skill Gap Analysis for your account. "
                        + "Please complete the Skill Gap Analysis section first.";
            }

            SkillGapAnalysis latest = analyses.get(analyses.size() - 1);

            return "Here is your saved Skill Gap Analysis:\n\n"
                    + "Missing skills: " + latest.getMissingSkills()
                    + "\n\nRecommendation: "
                    + latest.getRecommendation();
        }

        if (containsAny(text,
                "my career roadmap",
                "my saved roadmap",
                "my saved career plan",
                "show my roadmap")) {

            if (userId == null) {
                return "I could not identify your account. Please log in again.";
            }

            Optional<User> user = userRepository.findById(userId);

            if (user.isEmpty()
                    || user.get().getCareerGoal() == null
                    || user.get().getCareerGoal().isBlank()) {

                return "I couldn't find a saved career goal for your account. "
                        + "Please update your profile and set your career goal.";
            }

            String careerGoal = user.get().getCareerGoal();

            List<CareerRoadmap> roadmaps =
                    careerRoadmapRepository.findByUserId(userId);

            if (roadmaps != null) {

                for (int i = roadmaps.size() - 1; i >= 0; i--) {

                    CareerRoadmap roadmap = roadmaps.get(i);

                    if (roadmap.getCareerGoal() != null
                            && roadmap.getCareerGoal()
                            .equalsIgnoreCase(careerGoal)) {

                        return "Your saved career roadmap for "
                                + roadmap.getCareerGoal() + ":\n\n"
                                + roadmap.getRoadmapContent();
                    }
                }
            }

            return "I couldn't find a saved roadmap for your current career goal. "
                    + "Open the Career Roadmap section and generate or save "
                    + "your roadmap first.";
        }

        return null;
    }

    /*
     * Generate a response using Google's Gemini API.
     */
    private String generateGeminiResponse(String message) {

        String apiKey = System.getenv("GEMINI_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            System.err.println(
                    "Gemini API unavailable: GEMINI_API_KEY is not configured.");
            return null;
        }

        try {
            var requestBody = objectMapper.createObjectNode();

            requestBody.put("model", GEMINI_MODEL);

            requestBody.put(
                    "system_instruction",
                    """
                    You are Skillvexa's AI Career Assistant.

                    Skillvexa is a student-focused career development platform.

                    Help users with:
                    - Career planning and career choices
                    - Programming and technical concepts
                    - Java, Spring Boot, SQL and web development
                    - Skill development and learning roadmaps
                    - Resume improvement
                    - Interview preparation
                    - Fresher jobs and professional development
                    - Study plans and project suggestions

                    Give helpful, accurate, clear and practical answers.
                    Explain difficult concepts in beginner-friendly language.
                    Use headings and numbered steps when useful.
                    Adapt to the language used by the user.
                    Do not claim to have accessed a user's personal profile,
                    resume, saved analysis or roadmap unless that information
                    is explicitly supplied in the conversation.
                    Never invent job vacancies, salaries, qualifications,
                    personal data or external facts.
                    If you are uncertain, clearly explain the uncertainty.
                    """
            );

            requestBody.put("input", message);
            requestBody.put("store", false);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GEMINI_API_URL))
                    .timeout(Duration.ofSeconds(45))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", apiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(
                            objectMapper.writeValueAsString(requestBody)))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200
                    || response.statusCode() >= 300) {

                System.err.println(
                        "Gemini API returned HTTP status: "
                                + response.statusCode());

                try {
                    JsonNode errorRoot =
                            objectMapper.readTree(response.body());

                    String errorMessage = errorRoot
                            .path("error")
                            .path("message")
                            .asText("");

                    if (!errorMessage.isBlank()) {
                        System.err.println(
                                "Gemini API error: " + errorMessage);
                    }
                } catch (Exception ignored) {
                    // Do not log the raw response or API key.
                }

                return null;
            }

            JsonNode root = objectMapper.readTree(response.body());

            String status = root.path("status").asText("");

            if (!status.isEmpty()
                    && !"completed".equalsIgnoreCase(status)) {

                System.err.println(
                        "Gemini interaction did not complete successfully.");

                return null;
            }

            JsonNode steps = root.path("steps");

            for (JsonNode step : steps) {

                if (!"model_output".equals(
                        step.path("type").asText())) {
                    continue;
                }

                JsonNode content = step.path("content");

                for (JsonNode item : content) {

                    if ("text".equals(item.path("type").asText())) {

                        String answer = item.path("text").asText("");

                        if (!answer.isBlank()) {
                            return answer.trim();
                        }
                    }
                }
            }

            String outputText = root.path("output_text").asText("");

            if (!outputText.isBlank()) {
                return outputText.trim();
            }

            System.err.println(
                    "Gemini returned no usable text response.");

            return null;

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            System.err.println("Gemini request was interrupted.");

            return null;

        } catch (Exception exception) {

            System.err.println(
                    "Gemini request failed: "
                            + exception.getClass().getSimpleName());

            return null;
        }
    }

    /*
     * Use only relevant answers from the same user's saved chat history.
     * This method does not call Gemini.
     */
    private String findRelevantSavedAnswer(
            Long userId, String message) {

        if (userId == null
                || message == null
                || message.isBlank()) {
            return null;
        }

        String normalizedMessage = normalizeText(message);

        if (GREETINGS.contains(normalizedMessage)) {
            return null;
        }

        Set<String> queryWords = extractKeywords(message);

        if (queryWords.size() < 3) {
            return null;
        }

        try {
            List<AIChatHistory> history =
                    aiChatHistoryRepository.findByUserId(userId);

            if (history == null || history.isEmpty()) {
                return null;
            }

            String bestAnswer = null;
            double bestScore = 0.0;

            for (AIChatHistory savedChat : history) {

                if (savedChat == null
                        || savedChat.getUserMessage() == null
                        || savedChat.getAiResponse() == null
                        || savedChat.getAiResponse().isBlank()) {
                    continue;
                }

                String savedQuestion =
                        savedChat.getUserMessage().trim();

                if (savedQuestion.equalsIgnoreCase(message.trim())) {
                    continue;
                }

                String savedAnswer =
                        savedChat.getAiResponse().trim();

                if (savedAnswer.equalsIgnoreCase(UNAVAILABLE_MESSAGE)) {
                    continue;
                }

                Set<String> savedWords =
                        extractKeywords(savedQuestion);

                if (savedWords.size() < 3) {
                    continue;
                }

                Set<String> commonWords = new HashSet<>(queryWords);
                commonWords.retainAll(savedWords);

                if (commonWords.size() < 3) {
                    continue;
                }

                double queryCoverage =
                        (double) commonWords.size() / queryWords.size();

                double savedCoverage =
                        (double) commonWords.size() / savedWords.size();

                double score = Math.min(queryCoverage, savedCoverage);

                if (queryCoverage >= 0.70
                        && savedCoverage >= 0.50
                        && score > bestScore) {

                    bestScore = score;
                    bestAnswer = savedAnswer;
                }
            }

            if (bestAnswer != null) {
                System.out.println(
                        "Using a relevant answer from this user's saved chat history.");
            }

            return bestAnswer;

        } catch (Exception exception) {

            System.err.println(
                    "Saved-answer lookup failed: "
                            + exception.getClass().getSimpleName());

            return null;
        }
    }

    /*
     * Normalize text for greeting detection.
     */
    private String normalizeText(String text) {

        if (text == null) {
            return "";
        }

        return text.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9\\s]", "")
                .replaceAll("\\s+", " ")
                .trim();
    }

    /*
     * Extract meaningful keywords from a question.
     */
    private Set<String> extractKeywords(String text) {

        if (text == null || text.isBlank()) {
            return Set.of();
        }

        return WORD_PATTERN.matcher(
                        text.toLowerCase(Locale.ROOT))
                .results()
                .map(match -> match.group())
                .filter(word -> word.length() > 1)
                .filter(word -> !STOP_WORDS.contains(word))
                .collect(Collectors.toCollection(HashSet::new));
    }

    private boolean containsAny(String text, String... keywords) {

        for (String keyword : keywords) {
            if (text.contains(keyword)) {
                return true;
            }
        }

        return false;
    }
}

