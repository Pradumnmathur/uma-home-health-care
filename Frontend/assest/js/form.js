
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("enquiry-form");
    if (!form) return;

    const message = document.getElementById("form-message");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        message.className = "form-message";
        message.textContent = "";

        const button = form.querySelector('button[type="submit"]');

        try {
            window.validateEnquiryForm(form);

            const values = Object.fromEntries(
                new FormData(form).entries()
            );

            // Record whether the customer accepted the consent checkbox.
            const consentField = form.querySelector('[name="consent"]');
            values.consent = consentField?.checked === true;

            button.disabled = true;
            button.textContent = "Submitting…";

            await window.apiRequest("/enquiries", {
                method: "POST",
                body: values
            });

            form.reset();

            message.textContent =
                "Thank you! Your enquiry has been received. Our team will contact you.";

        } catch (error) {
            message.className = "form-message error";
            message.textContent = error.message;

        } finally {
            button.disabled = false;
            button.textContent = "Submit Enquiry →";
        }
    });
});
