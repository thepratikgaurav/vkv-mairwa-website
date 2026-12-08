const admissionForm = document.querySelector('#admissionEnquiryForm');
const floatingActionStack = document.querySelector('.floating-action-stack');

const ageCalculator = document.querySelector('#admissionAgeCalculator');

if (ageCalculator instanceof HTMLFormElement) {
  const dobInput = ageCalculator.querySelector('#childDob');
  const sessionSelect = ageCalculator.querySelector('#calcSession');
  const result = document.querySelector('#calculatorResult');
  const classSelect = document.querySelector('#class-applying-for');
  const admissionSessionSelect = document.querySelector('#academic-session');

  if (!(dobInput instanceof HTMLInputElement)
    || !(sessionSelect instanceof HTMLSelectElement)
    || !(result instanceof HTMLElement)
    || !(classSelect instanceof HTMLSelectElement)
    || !(admissionSessionSelect instanceof HTMLSelectElement)) {
    throw new Error('The admission age calculator is missing a required element.');
  }

  const cutoffForSession = (session) => {
    const year = session === '2026-27' ? 2026 : 2027;
    return new Date(year, 2, 31);
  };

  const dateInputValue = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  };

  const updateDateLimit = () => {
    dobInput.max = dateInputValue(cutoffForSession(sessionSelect.value));
  };

  const parseDateInput = (value) => {
    const parts = value.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return null;
    }

    const [year, month, day] = parts;
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
      ? date
      : null;
  };

  const addYears = (date, years) => {
    const targetYear = date.getFullYear() + years;
    const targetMonth = date.getMonth();
    const lastDayOfTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
    return new Date(targetYear, targetMonth, Math.min(date.getDate(), lastDayOfTargetMonth));
  };

  const ageAsOf = (birthDate, cutoff) => {
    let totalMonths = (cutoff.getFullYear() - birthDate.getFullYear()) * 12
      + cutoff.getMonth() - birthDate.getMonth();
    if (cutoff.getDate() < birthDate.getDate()) {
      totalMonths -= 1;
    }
    return {
      years: Math.floor(totalMonths / 12),
      months: totalMonths % 12
    };
  };

  const addResultText = (tagName, className, text) => {
    const element = document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    element.textContent = text;
    result.append(element);
    return element;
  };

  const renderResult = ({ age, cutoff, className, applyClass, eligibilityDate }) => {
    result.replaceChildren();
    result.classList.remove('is-error');
    result.hidden = false;

    const ageText = `${age.years} ${age.years === 1 ? 'Year' : 'Years'}, `
      + `${age.months} ${age.months === 1 ? 'Month' : 'Months'} as on `
      + `${cutoff.getDate()} March ${cutoff.getFullYear()}`;
    addResultText('p', 'calculator-result-age', ageText);
    addResultText('h3', 'calculator-result-class', className);

    if (eligibilityDate) {
      const eligibilityMonth = eligibilityDate.toLocaleString('en-IN', { month: 'long' });
      addResultText(
        'p',
        'calculator-result-note',
        `Your child will become eligible for Nursery in ${eligibilityMonth} ${eligibilityDate.getFullYear()}.`
      );
    }

    addResultText('p', 'calculator-documents-heading', 'Documents to prepare');
    const documents = document.createElement('ul');
    documents.className = 'calculator-documents';
    [
      'Birth Certificate',
      'Aadhaar Card',
      'Passport Photos',
      ...(age.years >= 6 ? ['Previous Report Card / Transfer Certificate (Class 1+)'] : [])
    ].forEach((documentName) => {
      const item = document.createElement('li');
      item.textContent = documentName;
      documents.append(item);
    });
    result.append(documents);

    if (applyClass) {
      const applyButton = document.createElement('button');
      applyButton.className = 'button button-navy calculator-apply';
      applyButton.type = 'button';
      applyButton.textContent = 'Apply for This Class';
      applyButton.addEventListener('click', () => {
        classSelect.value = applyClass;
        admissionSessionSelect.value = sessionSelect.value;
        document.querySelector('#admission-enquiry').scrollIntoView({ behavior: 'smooth' });
        classSelect.focus({ preventScroll: true });
      });
      result.append(applyButton);
    } else {
      addResultText(
        'p',
        'calculator-result-note',
        'For upper-class guidance, please contact the Admission Desk at +91 7061005549.'
      );
    }
  };

  updateDateLimit();
  sessionSelect.addEventListener('change', updateDateLimit);
  ageCalculator.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!ageCalculator.reportValidity()) {
      return;
    }

    const birthDate = parseDateInput(dobInput.value);
    if (!birthDate) {
      dobInput.setCustomValidity('Please enter a valid date of birth.');
      dobInput.reportValidity();
      dobInput.setCustomValidity('');
      return;
    }

    const cutoff = cutoffForSession(sessionSelect.value);
    if (birthDate > cutoff) {
      dobInput.setCustomValidity(`Date of birth must be on or before ${dateInputValue(cutoff)}.`);
      dobInput.reportValidity();
      dobInput.setCustomValidity('');
      return;
    }

    const age = ageAsOf(birthDate, cutoff);
    let className;
    let applyClass;
    let eligibilityDate;

    if (age.years < 4) {
      className = 'Not yet eligible for Nursery';
      applyClass = 'Nursery';
      eligibilityDate = addYears(birthDate, 4);
    } else if (age.years < 5) {
      className = 'Nursery';
      applyClass = 'Nursery';
    } else if (age.years < 6) {
      className = 'LKG';
      applyClass = 'LKG';
    } else if (age.years < 7) {
      className = 'UKG / Class 1';
      applyClass = 'Class 1';
    } else if (age.years < 14) {
      const classNumber = age.years - 5;
      className = `Class ${classNumber}`;
      applyClass = className;
    } else {
      className = 'Contact Admission Desk for upper-class guidance';
    }

    renderResult({ age, cutoff, className, applyClass, eligibilityDate });
  });
}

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
