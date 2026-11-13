window.validateEnquiryForm = function(form) {
 const phone=form.elements.phone.value.trim();
 if(!/^[0-9]{10}$/.test(phone)) throw new Error("Please enter a valid 10-digit phone number.");
 if(!form.elements.consent.checked) throw new Error("Please provide consent before submitting.");
 return true;
};