package com.quizapp.quizapp.config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.quizapp.quizapp.entity.Question;
import com.quizapp.quizapp.entity.TopicEntity;
import com.quizapp.quizapp.repository.QuestionRepository;
import com.quizapp.quizapp.repository.TopicRepository;

import lombok.RequiredArgsConstructor;

/**
 * Seeds starter quiz topics and questions ONLY when the topics table is empty.
 * Does NOT create any demo user or admin accounts.
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final TopicRepository topicRepository;
    private final QuestionRepository questionRepository;

    @Override
    public void run(String... args) {
        if (topicRepository.count() > 0) {
            return;
        }

        TopicEntity javaTopic = saveTopic(
                "Java Basics",
                "Core Java concepts including OOP, collections, exceptions, and JVM basics."
        );
        questionRepository.saveAll(List.of(
                createQuestion(javaTopic,
                        "Which keyword is used to inherit a class in Java?",
                        "implements", "extends", "inherits", "super", "B"),
                createQuestion(javaTopic,
                        "Which collection does NOT allow duplicate elements?",
                        "ArrayList", "LinkedList", "HashSet", "Vector", "C"),
                createQuestion(javaTopic,
                        "What is the default value of a boolean instance variable in Java?",
                        "true", "false", "null", "0", "B"),
                createQuestion(javaTopic,
                        "Which component executes Java bytecode?",
                        "JDK", "Compiler", "JVM", "Maven", "C"),
                createQuestion(javaTopic,
                        "Which block always executes whether an exception occurs or not?",
                        "try", "catch", "throw", "finally", "D")
        ));

        TopicEntity springTopic = saveTopic(
                "Spring Boot",
                "REST APIs, dependency injection, annotations, and Spring Data JPA fundamentals."
        );
        questionRepository.saveAll(List.of(
                createQuestion(springTopic,
                        "Which annotation combines @Controller and @ResponseBody?",
                        "@Service", "@RestController", "@Component", "@Repository", "B"),
                createQuestion(springTopic,
                        "Which file is commonly used to configure database URL and server port?",
                        "pom.xml", "index.html", "application.properties", "schema.json", "C"),
                createQuestion(springTopic,
                        "Which interface provides ready-made CRUD methods in Spring Data JPA?",
                        "JpaRepository", "RestTemplate", "WebMvcConfigurer", "EntityManagerFactory", "A"),
                createQuestion(springTopic,
                        "Which HTTP status code represents a newly created resource?",
                        "200 OK", "201 Created", "400 Bad Request", "404 Not Found", "B"),
                createQuestion(springTopic,
                        "Which annotation handles exceptions across all controllers?",
                        "@RestControllerAdvice", "@CrossOrigin", "@Autowired", "@Entity", "A")
        ));

        TopicEntity reactTopic = saveTopic(
                "React JS",
                "Hooks, component state, routing, props, and modern React fundamentals."
        );
        questionRepository.saveAll(List.of(
                createQuestion(reactTopic,
                        "Which hook is used to perform side effects such as fetching API data?",
                        "useState", "useEffect", "useRef", "useMemo", "B"),
                createQuestion(reactTopic,
                        "How is data passed from a parent component to a child component?",
                        "State", "Props", "Hooks", "Routes", "B"),
                createQuestion(reactTopic,
                        "Which prop helps React identify list items efficiently during re-renders?",
                        "id", "index", "key", "name", "C"),
                createQuestion(reactTopic,
                        "Which hook is best for managing shared login state across components?",
                        "useContext", "useCallback", "useId", "useLayoutEffect", "A"),
                createQuestion(reactTopic,
                        "What does JSX compile down to?",
                        "SQL queries", "Plain JavaScript function calls", "CSS modules", "Bytecode", "B")
        ));
    }

    private TopicEntity saveTopic(String title, String description) {
        TopicEntity topic = new TopicEntity();
        topic.setTitle(title);
        topic.setDescription(description);
        return topicRepository.save(topic);
    }

    private Question createQuestion(
            TopicEntity topic,
            String text,
            String a, String b, String c, String d,
            String correct) {
        Question q = new Question();
        q.setTopic(topic);
        q.setQuestionText(text);
        q.setOptionA(a);
        q.setOptionB(b);
        q.setOptionC(c);
        q.setOptionD(d);
        q.setCorrectOption(correct);
        return q;
    }
}
