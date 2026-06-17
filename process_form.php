<?php
// Database connection parameters - Move to a separate config file in production
$servername = "localhost"; 
$username = "u852411944_mingle_db"; 
$password = "8792979465@@@Jay"; // This should be stored securely in a production environment
$dbname = "u852411944_Mingle_db"; 

// Set error handling
ini_set('display_errors', 0); // Don't display errors to users
ini_set('log_errors', 1); // Log errors instead
error_reporting(E_ALL); // Report all errors

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    // Log connection error to file for debugging
    error_log("Database connection failed: " . $conn->connect_error, 0);
    echo json_encode(["status" => "error", "message" => "Unable to connect to database. Please try again later."]);
    exit;
}

// Set character encoding
$conn->set_charset("utf8mb4");

// Function to sanitize input data
function sanitize_input($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data);
    return $data;
}

// Process form data when form is submitted
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Collect and sanitize form data
    $name = sanitize_input($_POST["name"] ?? '');
    $email = sanitize_input($_POST["email"] ?? '');
    $phone = sanitize_input($_POST["phone"] ?? '');
    $message = sanitize_input($_POST["message"] ?? '');
    $submission_date = date("Y-m-d H:i:s");
    
    // Validate form data
    $errors = [];
    
    // Validate name
    if (empty($name)) {
        $errors[] = "Name is required";
    }
    
    // Validate email
    if (empty($email)) {
        $errors[] = "Email is required";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = "Invalid email format";
    }
    
    // Validate phone
    if (empty($phone)) {
        $errors[] = "Phone number is required";
    }
    
    // Validate message
    if (empty($message)) {
        $errors[] = "Message is required";
    }
    
    // If no validation errors, proceed with database insertion
    if (empty($errors)) {
        try {
            // Prepare SQL statement to prevent SQL injection
            $stmt = $conn->prepare("INSERT INTO contact_submissions (name, email, phone, message, submission_date) VALUES (?, ?, ?, ?, ?)");
            if (!$stmt) {
                throw new Exception("Prepare failed: " . $conn->error);
            }
            
            $stmt->bind_param("sssss", $name, $email, $phone, $message, $submission_date);
            
            // Execute the statement
            if ($stmt->execute()) {
                // Success - return success message
                echo json_encode(["status" => "success", "message" => "Thank you for your message. We will get back to you soon!"]);
            } else {
                throw new Exception("Execute failed: " . $stmt->error);
            }
            
            // Close statement
            $stmt->close();
        } catch (Exception $e) {
            // Log the error
            error_log("Database error: " . $e->getMessage(), 0);
            echo json_encode(["status" => "error", "message" => "We couldn't process your request. Please try again later."]);
        }
    } else {
        // Return validation errors
        echo json_encode(["status" => "error", "message" => implode(", ", $errors)]);
    }
} else {
    // Not a POST request
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}

// Close connection
$conn->close();
?>