"""
Way2Vidyalaya - AI Automation Bot System
Automatically fills and submits university applications using Playwright/Selenium
"""

import os
import json
import time
import logging
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('automation.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger('Way2Vidyalaya-Bot')


class ApplicationBot:
    """Base class for university application automation"""
    
    def __init__(self, browser_type='playwright'):
        self.browser_type = browser_type
        self.browser = None
        self.page = None
        self.screenshots_dir = 'screenshots'
        os.makedirs(self.screenshots_dir, exist_ok=True)
    
    async def init_playwright(self):
        """Initialize Playwright browser"""
        from playwright.async_api import async_playwright
        self.playwright = await async_playwright().start()
        self.browser = await self.playwright.chromium.launch(headless=True)
        self.context = await self.browser.new_context(
            viewport={'width': 1920, 'height': 1080},
            user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        )
        self.page = await self.context.new_page()
        logger.info('Playwright browser initialized')
    
    def init_selenium(self):
        """Initialize Selenium browser"""
        from selenium import webdriver
        from selenium.webdriver.chrome.options import Options
        options = Options()
        options.add_argument('--headless')
        options.add_argument('--no-sandbox')
        options.add_argument('--disable-dev-shm-usage')
        options.add_argument('--window-size=1920,1080')
        self.browser = webdriver.Chrome(options=options)
        logger.info('Selenium browser initialized')
    
    async def fill_form_field(self, selector, value):
        """Fill a form field with error handling"""
        try:
            if self.browser_type == 'playwright':
                await self.page.fill(selector, str(value))
            else:
                from selenium.webdriver.common.by import By
                element = self.browser.find_element(By.CSS_SELECTOR, selector)
                element.clear()
                element.send_keys(str(value))
            logger.info(f'Filled field {selector}')
            return True
        except Exception as e:
            logger.error(f'Error filling {selector}: {e}')
            return False
    
    async def upload_file(self, selector, file_path):
        """Upload a file to a form"""
        try:
            if self.browser_type == 'playwright':
                await self.page.set_input_files(selector, file_path)
            else:
                from selenium.webdriver.common.by import By
                element = self.browser.find_element(By.CSS_SELECTOR, selector)
                element.send_keys(os.path.abspath(file_path))
            logger.info(f'Uploaded file to {selector}')
            return True
        except Exception as e:
            logger.error(f'Error uploading file: {e}')
            return False
    
    async def take_screenshot(self, name):
        """Take a screenshot for logging"""
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filepath = os.path.join(self.screenshots_dir, f'{name}_{timestamp}.png')
        try:
            if self.browser_type == 'playwright':
                await self.page.screenshot(path=filepath, full_page=True)
            else:
                self.browser.save_screenshot(filepath)
            logger.info(f'Screenshot saved: {filepath}')
            return filepath
        except Exception as e:
            logger.error(f'Screenshot error: {e}')
            return None
    
    async def navigate(self, url):
        """Navigate to a URL"""
        try:
            if self.browser_type == 'playwright':
                await self.page.goto(url, wait_until='networkidle')
            else:
                self.browser.get(url)
                time.sleep(3)
            logger.info(f'Navigated to {url}')
            return True
        except Exception as e:
            logger.error(f'Navigation error: {e}')
            return False
    
    async def click_element(self, selector):
        """Click an element"""
        try:
            if self.browser_type == 'playwright':
                await self.page.click(selector)
            else:
                from selenium.webdriver.common.by import By
                self.browser.find_element(By.CSS_SELECTOR, selector).click()
            logger.info(f'Clicked {selector}')
            return True
        except Exception as e:
            logger.error(f'Click error: {e}')
            return False
    
    async def close(self):
        """Close the browser"""
        try:
            if self.browser_type == 'playwright':
                await self.browser.close()
                await self.playwright.stop()
            else:
                self.browser.quit()
            logger.info('Browser closed')
        except Exception as e:
            logger.error(f'Close error: {e}')


class UniversityApplicationProcessor:
    """Processes application submissions for specific universities"""
    
    def __init__(self):
        self.bot = ApplicationBot()
        self.submission_log = []
    
    async def process_application(self, application_data, university_data, student_data, documents):
        """
        Main method to process a university application
        
        Args:
            application_data: Application form data
            university_data: University details including application URL
            student_data: Student profile information
            documents: List of document file paths
        """
        logger.info(f"Processing application for {university_data['name']}")
        
        log_entry = {
            'university': university_data['name'],
            'started_at': datetime.now().isoformat(),
            'status': 'in_progress',
            'steps': []
        }
        
        try:
            # Step 1: Initialize browser
            await self.bot.init_playwright()
            log_entry['steps'].append({'step': 'browser_init', 'status': 'success'})
            
            # Step 2: Navigate to application page
            app_url = university_data.get('application_url', '')
            if not app_url:
                raise Exception('No application URL provided')
            
            await self.bot.navigate(app_url)
            log_entry['steps'].append({'step': 'navigate', 'status': 'success', 'url': app_url})
            
            # Step 3: Fill personal details
            personal = student_data.get('personal_details', {})
            fields_filled = 0
            
            field_mappings = {
                '#firstName': personal.get('first_name', ''),
                '#lastName': personal.get('last_name', ''),
                '#email': student_data.get('email', ''),
                '#phone': student_data.get('phone', ''),
                '#dob': personal.get('date_of_birth', ''),
                '#nationality': personal.get('nationality', ''),
                '#address': personal.get('address', ''),
                '#passportNumber': student_data.get('passport_number', ''),
            }
            
            for selector, value in field_mappings.items():
                if value:
                    result = await self.bot.fill_form_field(selector, value)
                    if result:
                        fields_filled += 1
            
            log_entry['steps'].append({
                'step': 'personal_details',
                'status': 'success',
                'fields_filled': fields_filled
            })
            
            # Step 4: Fill academic details
            academic = application_data.get('academic_history', [])
            if academic:
                for i, record in enumerate(academic):
                    await self.bot.fill_form_field(f'#institution_{i}', record.get('institution', ''))
                    await self.bot.fill_form_field(f'#degree_{i}', record.get('degree', ''))
                    await self.bot.fill_form_field(f'#gpa_{i}', record.get('gpa', ''))
            
            log_entry['steps'].append({'step': 'academic_details', 'status': 'success'})
            
            # Step 5: Fill test scores
            test_scores = application_data.get('test_scores', {})
            for test, score in test_scores.items():
                await self.bot.fill_form_field(f'#score_{test}', str(score))
            
            log_entry['steps'].append({'step': 'test_scores', 'status': 'success'})
            
            # Step 6: Upload documents
            for doc in documents:
                await self.bot.upload_file('input[type="file"]', doc['file_path'])
                await asyncio.sleep(2)
            
            log_entry['steps'].append({
                'step': 'documents_upload',
                'status': 'success',
                'docs_uploaded': len(documents)
            })
            
            # Step 7: Take pre-submission screenshot
            screenshot = await self.bot.take_screenshot(f"pre_submit_{university_data['name'].replace(' ', '_')}")
            log_entry['steps'].append({'step': 'pre_submit_screenshot', 'path': screenshot})
            
            # Step 8: Submit application
            # await self.bot.click_element('#submitButton')
            logger.info('Application ready for submission (dry run)')
            log_entry['steps'].append({'step': 'submit', 'status': 'dry_run'})
            
            # Step 9: Capture confirmation
            screenshot = await self.bot.take_screenshot(f"confirmation_{university_data['name'].replace(' ', '_')}")
            log_entry['steps'].append({'step': 'confirmation_screenshot', 'path': screenshot})
            
            log_entry['status'] = 'completed'
            log_entry['completed_at'] = datetime.now().isoformat()
            
        except Exception as e:
            logger.error(f"Application processing error: {e}")
            log_entry['status'] = 'failed'
            log_entry['error'] = str(e)
            await self.bot.take_screenshot('error')
        
        finally:
            await self.bot.close()
        
        self.submission_log.append(log_entry)
        return log_entry
    
    def get_submission_log(self):
        """Return all submission logs"""
        return self.submission_log


class QueueWorker:
    """Processes application queue from the backend"""
    
    def __init__(self, api_base_url):
        self.api_base = api_base_url
        self.processor = UniversityApplicationProcessor()
    
    async def poll_queue(self):
        """Poll for pending applications and process them"""
        import aiohttp
        
        while True:
            try:
                async with aiohttp.ClientSession() as session:
                    # Fetch pending applications
                    async with session.get(f'{self.api_base}/admin/pending-submissions') as resp:
                        data = await resp.json()
                        pending = data.get('data', [])
                    
                    for submission in pending:
                        # Process each application
                        result = await self.processor.process_application(
                            application_data=submission['application'],
                            university_data=submission['university'],
                            student_data=submission['student'],
                            documents=submission['documents']
                        )
                        
                        # Update status in backend
                        await session.put(
                            f'{self.api_base}/admin/submission-status/{submission["id"]}',
                            json={
                                'status': result['status'],
                                'log': result
                            }
                        )
                
            except Exception as e:
                logger.error(f"Queue polling error: {e}")
            
            await asyncio.sleep(30)  # Poll every 30 seconds


import asyncio

if __name__ == '__main__':
    print("=" * 60)
    print("Way2Vidyalaya - AI Application Bot System")
    print("=" * 60)
    print("\nBot system ready. Use QueueWorker to process applications.")
    print("Example usage:")
    print("  worker = QueueWorker('http://localhost:5000/api')")
    print("  asyncio.run(worker.poll_queue())")
    print("\nFor testing:")
    print("  bot = ApplicationBot()")
    print("  asyncio.run(bot.init_playwright())")
