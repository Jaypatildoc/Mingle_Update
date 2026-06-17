document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.querySelector('.contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Create form data object
            const formData = new FormData(contactForm);
            
            // Create and configure AJAX request
            const xhr = new XMLHttpRequest();
            xhr.open('POST', 'process_form.php', true);
            xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
            
            // Create response handler
            xhr.onload = function() {
                if (xhr.status >= 200 && xhr.status < 400) {
                    // Success response
                    try {
                        const response = JSON.parse(xhr.responseText);
                        
                        // Create message element
                        const messageElement = document.createElement('div');
                        messageElement.className = response.status === 'success' ? 'form-success' : 'form-error';
                        messageElement.textContent = response.message;
                        
                        // Clear any existing messages
                        const existingMessages = contactForm.querySelectorAll('.form-success, .form-error');
                        existingMessages.forEach(msg => msg.remove());
                        
                        // Add message to the form
                        contactForm.appendChild(messageElement);
                        
                        // If success, reset the form
                        if (response.status === 'success') {
                            contactForm.reset();
                            
                            // Remove success message after 5 seconds
                            setTimeout(() => {
                                messageElement.remove();
                            }, 5000);
                        }
                    } catch (e) {
                        console.error('Error parsing JSON response:', e);
                        showErrorMessage('There was a problem processing your request. Please try again.');
                    }
                } else {
                    // Error response
                    console.error('Server returned an error');
                }
            };
            
            // Handle network errors
            xhr.onerror = function() {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'SUBMIT';
                }
                showErrorMessage('Connection error. Please check your internet connection and try again.');
            };
            
            // Handle timeout
            xhr.ontimeout = function() {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'SUBMIT';
                }
                showErrorMessage('Request timed out. Please try again later.');
            };
            
            // Helper function to show error message
            function showErrorMessage(message) {
                // Clear any existing messages
                const existingMessages = contactForm.querySelectorAll('.form-success, .form-error');
                existingMessages.forEach(msg => msg.remove());
                
                // Create and add error message
                const messageElement = document.createElement('div');
                messageElement.className = 'form-error';
                messageElement.textContent = message;
                contactForm.appendChild(messageElement);
            }
            
            // Send the form data
            xhr.send(formData);
        });
    }
});