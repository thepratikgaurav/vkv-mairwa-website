const admissionForm = document.querySelector('#admissionEnquiryForm');
const floatingActionStack = document.querySelector('.floating-action-stack');

if (admissionForm instanceof HTMLFormElement) {
  const feedback = admissionForm.querySelector('[data-form-feedback]');
  const submitButton = admissionForm.querySelector('button[type="submit"]');
  const mobileInput = admissionForm.elements.namedItem('mobile_number');
  const whatsappButton = admissionForm.querySelector('[data-whatsapp-enquiry]');

  if (!(feedback instanceof HTMLElement)
    || !(submitButton instanceof HTMLButtonElement)
    || !(mobileInput instanceof HTMLInputElement)
    || !(whatsappButton instanceof HTMLButtonElement)) {
    throw new Error('The admission enquiry form is missing a required element.');
  }

  const showFeedback = (message, isSuccess) => {
    feedback.textContent = message;
    feedback.classList.toggle('is-success', isSuccess);
    feedback.classList.toggle('is-error', !isSuccess);
    feedback.setAttribute('role', isSuccess ? 'status' : 'alert');
    feedback.hidden = false;
    feedback.focus();
  };

  admissionForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    feedback.hidden = true;

    if (!admissionForm.reportValidity()) {
      return;
    }

    if (!/^[6-9][0-9]{9}$/.test(mobileInput.value)) {
      mobileInput.setCustomValidity('Please enter a valid 10-digit Indian mobile number.');
      mobileInput.reportValidity();
      mobileInput.setCustomValidity('');
      return;
    }

    const originalButtonMarkup = submitButton.innerHTML;
    const formData = new FormData(admissionForm);
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      const result = await response.json();

      if (!response.ok || !result || result.success !== true) {
        throw new Error(result && typeof result.message === 'string'
          ? result.message
          : 'Please try again or send your enquiry via WhatsApp.');
      }

      admissionForm.reset();
      showFeedback(
        'Thank you! Your admission enquiry has been received. Our Admission Desk will contact you shortly.',
        true
      );
    } catch (error) {
      showFeedback(
        error instanceof Error
          ? `We could not submit your enquiry: ${error.message}`
          : 'We could not submit your enquiry. Please try again or send it via WhatsApp.',
        false
      );
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = originalButtonMarkup;
    }
  });

  whatsappButton.addEventListener('click', () => {
    const formData = new FormData(admissionForm);
    const valueFor = (name) => {
      const value = formData.get(name);
      return typeof value === 'string' && value.trim() ? value.trim() : 'Not provided';
    };
    const message = [
      'New Admission Enquiry - Vivekanand Kendriya Vidyalaya',
      '',
      `Student Name: ${valueFor('student_name')}`,
      `Class: ${valueFor('class_applying')}`,
      `Session: ${valueFor('academic_session')}`,
      `Parent Name: ${valueFor('parent_name')}`,
      `Mobile: ${valueFor('mobile_number')}`,
      `Village/Locality: ${valueFor('village_locality')}`,
      `Transport: ${valueFor('transport_required')}`,
      `Message: ${valueFor('message')}`
    ].join('\n');

    window.open(
      `https://wa.me/917061005549?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  });

  if (floatingActionStack && 'IntersectionObserver' in window) {
    const formVisibilityObserver = new IntersectionObserver(([entry]) => {
      floatingActionStack.classList.toggle('is-hidden', entry.isIntersecting);
    }, { threshold: 0.01 });
    formVisibilityObserver.observe(admissionForm);
  }
}
