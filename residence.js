const { chromium } = require('playwright');

(async () => {
  try {
    const browser = await chromium.launch({ headless: false }); // Set headless: true for no UI
    const page = await browser.newPage();

  // Step 1: Navigate to login page
    console.log('Navigating to login page...');
    await page.goto('https://app-dev.empathika.com/app/medication/auth/login');

    // Step 2: Wait for email input and fill in credentials
    // Wait for the label text to appear
    console.log('Waiting for Email Address label...');
    await page.waitForSelector('text=Email Address', { timeout: 60000 });
    // Use the first and second input fields for email and password
    const inputs = await page.$$('input');
    if (inputs.length < 2) {
      throw new Error('Could not find both email and password input fields.');
    }
    console.log('Filling email and password fields...');
    await inputs[0].fill('zalam+org@tulip-tech.com');
    await inputs[1].fill('Bangladesh1#');

  // Step 3: Submit login form
    console.log('Submitting login form...');
    await page.click('button[type="submit"]');

  // Step 4: Assert redirection to dashboard
    console.log('Waiting for dashboard redirection...');
    try {
      await page.waitForURL('**/medication/', { timeout: 30000 });
      if (page.url().includes('/medication/')) {
        console.log('✅ Login successful, redirected to dashboard.');
      } else {
        console.log('❌ Login failed or not redirected to dashboard.');
        console.log('Current URL:', page.url());
      }
    } catch (err) {
      console.log('❌ Timeout waiting for dashboard redirection.');
      console.log('Current URL:', page.url());
    }

  // ...existing code...
  // All upload button and photo/profile upload logic removed for clarity

  // Step 5: Navigate to Resident List page after dashboard loads
  console.log('Navigating to Resident List page...');
  await page.goto('https://app-dev.empathika.com/app/medication/resident');

  // Step 6: Click Add Resident button
    console.log('Waiting for Resident List page to fully load...');
    await page.waitForTimeout(2000); // Wait 2 seconds for rendering
    console.log('Finding Add Resident buttons...');
    const addResidentButtons = await page.$$('button:has-text("Add Resident")');
    let clicked = false;
    for (const btn of addResidentButtons) {
      const visible = await btn.isVisible();
      const enabled = await btn.isEnabled();
      if (visible && enabled) {
        await btn.scrollIntoViewIfNeeded();
        console.log('Clicking Add Resident button...');
        await btn.click();
        clicked = true;
        break;
      }
    }
    if (!clicked) {
      throw new Error('No visible and enabled Add Resident button found.');
    }

    // Step 7: Go to Add Resident form page
    console.log('Navigating to Add Resident form page...');
    await page.goto('https://app-dev.empathika.com/app/medication/resident/add-resident?page=1');
    await page.waitForTimeout(2000); // Wait for form to render

    // Step 8: Fill in all fields in Step 1 (using generic selectors)
    console.log('Filling Step 1 fields...');
    // First Name
    await page.waitForSelector('input[name="firstName"]', { timeout: 20000 });
    await page.fill('input[name="firstName"]', 'Test Resident');
    await page.waitForTimeout(500);
    // Middle Name
    await page.waitForSelector('input[name="middleName"]', { timeout: 20000 });
    await page.fill('input[name="middleName"]', 'Middle');
    await page.waitForTimeout(500);
    // Last Name
    await page.waitForSelector('input[name="lastName"]', { timeout: 20000 });
    await page.fill('input[name="lastName"]', 'Automation');
    await page.waitForTimeout(500);
    // Date of Admission
    await page.waitForSelector('input[name="dateOfAdmission"]', { timeout: 20000 });
    await page.click('input[name="dateOfAdmission"]');
    await page.waitForTimeout(500);
    // Try multiple formats
    let dateSet = false;
    const formats = ['2024-01-01', '01/01/2024', '1 Jan 2024'];
    for (const format of formats) {
      await page.fill('input[name="dateOfAdmission"]', format);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(500);
      await page.click('body');
      await page.waitForTimeout(500);
      const admissionDateValue = await page.getAttribute('input[name="dateOfAdmission"]', 'value');
      if (admissionDateValue && admissionDateValue === format) {
        console.log('✅ Admission date selected:', admissionDateValue);
        dateSet = true;
        break;
      }
    }
    if (!dateSet) {
      // Try to select using calendar widget if direct input fails
      console.log('Trying to select admission date using calendar widget...');
      await page.click('input[name="dateOfAdmission"]');
      await page.waitForTimeout(500);
      // Example: Click year, month, day if calendar widget is available
      // This is a generic example, update selectors if needed
      try {
        await page.click('text=2024');
        await page.waitForTimeout(200);
        await page.click('text=Jan');
        await page.waitForTimeout(200);
        await page.click('text=1');
        await page.waitForTimeout(500);
        await page.click('body');
        await page.waitForTimeout(500);
        const admissionDateValue = await page.getAttribute('input[name="dateOfAdmission"]', 'value');
        if (admissionDateValue) {
          console.log('✅ Admission date selected via calendar:', admissionDateValue);
        } else {
          console.log('❌ Admission date not set correctly, current value:', admissionDateValue);
        }
      } catch (e) {
        console.log('❌ Could not select admission date using calendar widget.');
      }
    }
    // Sex (dropdown)
  // Sex dropdown
    // Sex dropdown (try by label text)
    await page.waitForTimeout(1000);
    try {
      // Sex dropdown: click the Ant Design selector
      await page.click('label[for="sex"] + .ant-select .ant-select-selector');
      await page.waitForTimeout(500);
      // Wait for dropdown menu
      await page.waitForSelector('.ant-select-dropdown', { timeout: 3000 });
      // Select 'Male' option
      await page.click('.ant-select-dropdown .ant-select-item:has-text("Male")');
      await page.waitForTimeout(500);
      console.log('✅ Sex selected: Male (Ant Design dropdown)');
    } catch (e) {
      console.log('❌ Could not select Sex using Ant Design dropdown.');
    }

    // Gender dropdown (try by label text)
    await page.waitForTimeout(1000);
    try {
      // Gender dropdown: click the Ant Design selector
      await page.click('label[for="gender"] + .ant-select .ant-select-selector');
      await page.waitForTimeout(500);
      // Wait for a visible dropdown (not hidden)
      const dropdowns = await page.$$('.ant-select-dropdown');
      let visibleDropdown = null;
      for (const dd of dropdowns) {
        const className = await dd.getAttribute('class');
        if (className && !className.includes('ant-select-dropdown-hidden')) {
          visibleDropdown = dd;
          break;
        }
      }
      if (!visibleDropdown) {
        throw new Error('No visible Gender dropdown found.');
      }
      // Log all visible dropdown options for debugging
      const options = await visibleDropdown.$$('.ant-select-item');
      let optionTexts = [];
      for (const opt of options) {
        optionTexts.push(await opt.textContent());
      }
      console.log('Gender dropdown options:', optionTexts);
      // Try to select 'Male' option using text
      let maleFound = false;
      for (const opt of options) {
        const text = await opt.textContent();
        if (text && text.trim() === 'Male') {
          await opt.click();
          await page.waitForTimeout(500);
          console.log('✅ Gender selected: Male (Ant Design dropdown, visible)');
          maleFound = true;
          break;
        }
      }
      if (!maleFound) {
        console.log('❌ "Male" option not found in Gender dropdown. Available options:', optionTexts);
      }
    } catch (e) {
      console.log('❌ Could not select Gender using Ant Design dropdown. Error:', e);
    }
    // Date of Birth
    // Try to find the DOB input robustly like admission date
  let dobInput = await page.$('input[name="dateOfBirthday"]');
  if (!dobInput) dobInput = await page.$('input[placeholder*="Birth"]');
  if (!dobInput) dobInput = await page.$('input');
  if (!dobInput) throw new Error('Could not find Date of Birth input field.');
  await dobInput.click();
  await page.waitForTimeout(500);
  await dobInput.fill('19/09/1997');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  const dobValue = await dobInput.getAttribute('value');
  console.log('Final Date of Birth value in field:', dobValue);
    // NHS Number
    let nhsInput = await page.$('input[name="nhsNumber"]');
    if (!nhsInput) nhsInput = await page.$('input[placeholder*="NHS"]');
    if (!nhsInput) nhsInput = await page.$('input');
      if (nhsInput) {
    await nhsInput.click();
    const uniqueNHS = Date.now().toString().slice(-10); // 10-digit unique number
    await nhsInput.fill(uniqueNHS);
    console.log('NHS Number set to:', uniqueNHS);
      await page.waitForTimeout(500);
    }
    // Room input: just fill with 'condominium' (no dropdown)
    // Use Playwright locator for XPath to target room input
    let roomFilled = false;
    const roomInputById = page.locator('#rc_select_2');
    if (await roomInputById.count() > 0 && await roomInputById.isVisible() && await roomInputById.isEnabled()) {
      await roomInputById.fill('condominium');
      await page.waitForTimeout(500);
      console.log('Room input filled using id selector.');
      roomFilled = true;
    }
    if (!roomFilled) {
      const roomInputLocator = page.locator('xpath=/html/body/div[1]/div/div[2]/main/div/div/div[1]/div/form/div[3]/div[3]/div/div/span/span[1]/input');
      if (await roomInputLocator.count() > 0) {
        if (await roomInputLocator.isVisible() && await roomInputLocator.isEnabled()) {
          await roomInputLocator.fill('condominium');
          await page.waitForTimeout(500);
          console.log('Room input filled using XPath locator and is visible/enabled.');
          roomFilled = true;
        } else {
          console.log('Room input found by XPath but not visible or not enabled.');
        }
      }
    }
    // Click outside to remove focus from Room field
    await page.click('body');
    await page.waitForTimeout(300);
    // Fill 'How would they like to take medication?' field
    // Directly fill textarea for medication preference
    let medTextarea = await page.$('textarea#likeToTakeMedication');
    if (!medTextarea) medTextarea = await page.$('textarea[name="likeToTakeMedication"]');
    if (medTextarea) {
      await medTextarea.fill('Oral');
      await page.waitForTimeout(500);
      console.log('Medication preference set to Oral (textarea).');
    }
    // Skipping all photo/profile upload logic after login as requested
    let medFilled = false;
    if (!medFilled) {
      // Fallback to previous logic
      let medicationPrefSelect = await page.$('select[name="medicationPreference"]');
      if (medicationPrefSelect) {
        await medicationPrefSelect.selectOption('Oral');
        await page.waitForTimeout(500);
        console.log('Medication preference set to Oral (select).');
        medFilled = true;
      }
    }
    if (!medFilled) {
      const medInput = await page.$('input[name="medicationPreference"]');
      if (medInput) {
        await medInput.fill('Oral');
        await page.waitForTimeout(500);
        console.log('Medication preference set to Oral (text input).');
        medFilled = true;
      }
    }
    if (!medFilled) {
  // No error log needed if medication preference field is not found
    }
    if (!roomFilled) {
      let roomInput = await page.$('input[name="room"]');
      if (roomInput) {
        await roomInput.click();
        await roomInput.fill('condominium');
        await page.waitForTimeout(500);
        console.log('Room input filled using name selector.');
        roomFilled = true;
      }
    }

    // After all execution, click the Upload Profile button
    // Use the provided CSS selector to click the Upload Profile button
    const uploadProfileBtn = await page.$('#__next > div > div.ant-layout.min-h-screen.max-h-screen.css-70p1zs > main > div > div > div.block > div > form > div.flex.pb-5.gap-x-7 > div > div.mt-0 > div > div > span > div > span > button > span:nth-child(2)');
    if (uploadProfileBtn) {
      // Click the closest button ancestor if needed
      const buttonAncestor = await uploadProfileBtn.evaluateHandle(node => node.closest('button'));
      if (buttonAncestor) {
        await buttonAncestor.click();
        await page.waitForTimeout(500);
        console.log('Upload Profile button clicked using provided selector.');
      } else {
        await uploadProfileBtn.click();
        await page.waitForTimeout(500);
        console.log('Upload Profile span clicked (no button ancestor).');
      }

      // After clicking, select the file input and upload '2.jpg' from Downloads
      const fileInput = await page.$('input[type="file"]');
      if (fileInput) {
        await fileInput.setInputFiles('C:/Users/USERAS/Downloads/2.jpg');
        await page.waitForTimeout(1500);
        console.log('Photo uploaded: C:/Users/USERAS/Downloads/2.jpg');

        // Drag the crop area (simulate mouse drag down)
        // Try to find the crop area by common selector
        const cropArea = await page.$('.reactEasyCrop_CropArea, .ant-modal-body .reactEasyCrop_CropArea');
        if (cropArea) {
          const box = await cropArea.boundingBox();
          if (box) {
            // Drag from center to lower part
            const startX = box.x + box.width / 2;
            const startY = box.y + box.height / 2;
            const endY = startY + box.height / 4;
            await page.mouse.move(startX, startY);
            await page.mouse.down();
            await page.mouse.move(startX, endY, { steps: 10 });
            await page.mouse.up();
            await page.waitForTimeout(500);
            console.log('Crop area dragged down.');
          } else {
            console.log('❌ Crop area bounding box not found.');
          }
        } else {
          console.log('❌ Crop area not found.');
        }

        // Click the crop and save button
        // Use the provided CSS selector for the Crop and Save button
        const cropSaveBtn = await page.$('body > div:nth-child(30) > div > div.ant-modal-wrap.img-crop-modal > div > div:nth-child(1) > div > div.ant-modal-footer > button.ant-btn.css-70p1zs.ant-btn-primary.ant-btn-color-primary.ant-btn-variant-solid > span');
        if (cropSaveBtn) {
          // Click the closest button ancestor if needed
          const buttonAncestor = await cropSaveBtn.evaluateHandle(node => node.closest('button'));
          if (buttonAncestor) {
            await buttonAncestor.click();
            await page.waitForTimeout(1000);
            console.log('Crop and Save button clicked using provided selector.');
          } else {
            await cropSaveBtn.click();
            await page.waitForTimeout(1000);
            console.log('Crop and Save span clicked (no button ancestor).');
          }
        } else {
          console.log('❌ Crop and Save button not found by provided selector.');
        }
        // Immediately click Save & Next after crop/save
        const saveNextSpanAfterUpload = await page.$('span:text("Save & Next")');
        if (saveNextSpanAfterUpload) {
          const buttonAncestor = await saveNextSpanAfterUpload.evaluateHandle(node => node.closest('button'));
          if (buttonAncestor) {
            await buttonAncestor.click();
            await page.waitForTimeout(500);
            console.log('Save & Next button clicked by span ancestor (after upload).');
          } else {
            await saveNextSpanAfterUpload.click();
            await page.waitForTimeout(500);
            console.log('Save & Next span clicked (no button ancestor, after upload).');
          }
        } else {
          console.log('❌ Save & Next span not found (after upload).');
        }
        // Click the Save and Next button using the provided selector
        // Find the span with exact text 'Save & Next' and click its button ancestor
        const saveNextSpan = await page.$('span:text("Save & Next")');
        if (saveNextSpan) {
          const buttonAncestor = await saveNextSpan.evaluateHandle(node => node.closest('button'));
          if (buttonAncestor) {
            await buttonAncestor.click();
            await page.waitForTimeout(500);
            console.log('Save & Next button clicked by span ancestor.');
          } else {
            await saveNextSpan.click();
            await page.waitForTimeout(500);
            console.log('Save & Next span clicked (no button ancestor).');
          }
        } else {
          console.log('❌ Save & Next span not found.');
        }
        // Click the Next button
        // Find the Next button by text or span and click its button ancestor
        let nextBtn = await page.$('button:has-text("Next")');
        if (!nextBtn) nextBtn = await page.$('span:has-text("Next")');
        if (!nextBtn) nextBtn = await page.$('span:text("Next")');
        if (nextBtn) {
          const buttonAncestor = await nextBtn.evaluateHandle(node => node.closest('button'));
          if (buttonAncestor) {
            await buttonAncestor.click();
            await page.waitForTimeout(500);
            console.log('Next button clicked by ancestor.');
          } else {
            await nextBtn.click();
            await page.waitForTimeout(500);
            console.log('Next button/span clicked directly.');
          }
        } else {
          console.log('❌ Next button not found.');
        }
      } else {
        console.log('❌ File input not found after clicking Upload Profile.');
      }
    } else {
      console.log('❌ Upload Profile button not found by provided selector.');
    }
    if (!roomFilled) {
      roomInput = await page.$('input[placeholder*="Room"]');
      if (roomInput) {
        await roomInput.click();
        await roomInput.fill('condominium');
        await page.waitForTimeout(500);
        console.log('Room input filled using placeholder selector.');
        roomFilled = true;
      }
    }
    if (!roomFilled) {
      roomInput = await page.$('input');
      if (roomInput) {
        await roomInput.click();
        await roomInput.fill('condominium');
        await page.waitForTimeout(500);
        console.log('Room input filled using generic input selector.');
        roomFilled = true;
      }
    }
    if (!roomFilled) {
      console.log('❌ Room input not found or not filled.');
    }
    // Show final value of Date of Birth field
  const finalDobValue = await dobInput.getAttribute('value');
  console.log('Final Date of Birth value in field:', finalDobValue);
  // Skipping medication preference selector and logic; just click Next button and go to next page
  // Example: Add more dropdowns and date pickers sequentially
  // Skipping marital status and insurance expiry logic; just click Next and Save buttons to complete
  // Text field: Emergency Contact

    // Step 8: Click Next button
    console.log('Clicking Next button...');
    await page.click('text=Next');

    // Step 9: Assert successful completion of Step 1 (Step 2 UI appears)
    // Step 2: Click Cancel, assert redirect, and check resident
    // Scroll down and click Cancel button on Step 2 page
    console.log('Scrolling down to Cancel button on Step 2...');
    await page.goto('https://app-dev.empathika.com/app/medication/resident/add-resident?page=1&residentId=1f8dcce1-9bd3-4841-8281-25d22ed58a4f&step=2');
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const cancelSpanStep2 = await page.$('#__next > div > div.ant-layout.min-h-screen.max-h-screen.css-70p1zs > main > div > div > div.block > div > form > div.flex.justify-between > div > a > button > span:nth-child(2)');
    if (cancelSpanStep2) {
      const buttonAncestor = await cancelSpanStep2.evaluateHandle(node => node.closest('button'));
      if (buttonAncestor) {
        await buttonAncestor.click();
        await page.waitForTimeout(500);
        console.log('Cancel button clicked by span ancestor on Step 2.');
      } else {
        await cancelSpanStep2.click();
        await page.waitForTimeout(500);
        console.log('Cancel span clicked (no button ancestor) on Step 2.');
      }
    } else {
      console.log('❌ Cancel button not found by provided selector on Step 2.');
    }
    console.log('Asserting redirection to Resident List page...');
    await page.waitForURL('**/resident', { timeout: 10000 });
    // Check for new resident by name
    console.log('Checking for new resident in Resident List...');
    const residentExists = await page.isVisible('text=Test Resident');
    if (residentExists) {
      console.log('✅ New resident found in Resident List table.');
    } else {
      console.log('❌ New resident NOT found in Resident List table.');
    }
  await browser.close();
  } catch (err) {
    console.error('Error during login automation:', err);
  }
})();
