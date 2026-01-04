import requests
import sys
import json
import io
from datetime import datetime
from pathlib import Path

class IntelliSelectAPITester:
    def __init__(self, base_url="https://intelliselect.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.candidate_id = None
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {}
        
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, data=data, files=files, headers=headers, timeout=60)
                else:
                    headers['Content-Type'] = 'application/json'
                    response = requests.post(url, json=data, headers=headers, timeout=60)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, response.text
            else:
                self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}. Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def create_sample_pdf(self):
        """Create a simple PDF for testing"""
        try:
            from reportlab.pdfgen import canvas
            from reportlab.lib.pagesizes import letter
            
            buffer = io.BytesIO()
            p = canvas.Canvas(buffer, pagesize=letter)
            
            # Add content to PDF
            p.drawString(100, 750, "John Doe")
            p.drawString(100, 730, "Software Engineer")
            p.drawString(100, 700, "Experience:")
            p.drawString(120, 680, "- 5 years of Python development")
            p.drawString(120, 660, "- React and Node.js experience")
            p.drawString(120, 640, "- Machine Learning projects")
            p.drawString(100, 610, "Education:")
            p.drawString(120, 590, "- Bachelor's in Computer Science")
            p.drawString(100, 560, "Skills:")
            p.drawString(120, 540, "- Python, JavaScript, React, Node.js")
            p.drawString(120, 520, "- Machine Learning, Data Science")
            
            p.save()
            buffer.seek(0)
            return buffer
        except ImportError:
            # Fallback: create a minimal PDF manually
            # This is a very basic PDF structure
            pdf_content = """%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
>>
endobj

4 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
100 700 Td
(John Doe Resume) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000206 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
300
%%EOF"""
            return io.BytesIO(pdf_content.encode('utf-8'))

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )

    def test_candidate_registration(self):
        """Test candidate registration with resume upload"""
        # Create sample resume file
        resume_file = self.create_sample_pdf()
        
        form_data = {
            'full_name': 'John Doe',
            'email': 'john.doe@example.com',
            'phone': '+1234567890',
            'skills': 'Python, React, Node.js, Machine Learning',
            'experience_years': '5',
            'education': 'Bachelor\'s in Computer Science'
        }
        
        files = {
            'resume': ('resume.pdf', resume_file, 'application/pdf')
        }
        
        success, response = self.run_test(
            "Candidate Registration",
            "POST",
            "candidates/register",
            200,
            data=form_data,
            files=files
        )
        
        if success and isinstance(response, dict):
            self.candidate_id = response.get('candidate_id')
            print(f"   Candidate ID: {self.candidate_id}")
            print(f"   Status: {response.get('status')}")
            if response.get('analysis'):
                print(f"   AI Analysis Score: {response['analysis'].get('overall_score')}%")
        
        return success, response

    def test_get_test_questions(self):
        """Test fetching test questions"""
        success, response = self.run_test(
            "Get Test Questions",
            "GET",
            "test-questions",
            200
        )
        
        if success and isinstance(response, dict):
            questions = response.get('questions', [])
            print(f"   Found {len(questions)} questions")
            if questions:
                print(f"   Sample question: {questions[0].get('question', '')[:50]}...")
        
        return success, response

    def test_submit_test(self):
        """Test submitting test answers"""
        if not self.candidate_id:
            self.log_test("Submit Test", False, "No candidate ID available")
            return False, {}
        
        # First get questions to know what to answer
        success, questions_response = self.test_get_test_questions()
        if not success:
            return False, {}
        
        questions = questions_response.get('questions', [])
        if not questions:
            self.log_test("Submit Test", False, "No questions available")
            return False, {}
        
        # Create answers (just pick first option for each question)
        answers = {}
        for q in questions:
            if q.get('options'):
                answers[q['id']] = q['options'][0]  # Pick first option
        
        test_data = {
            'candidate_id': self.candidate_id,
            'answers': answers,
            'score': 0,
            'total_questions': len(questions)
        }
        
        success, response = self.run_test(
            "Submit Test",
            "POST",
            "test-submissions",
            200,
            data=test_data
        )
        
        if success and isinstance(response, dict):
            print(f"   Test Score: {response.get('score')}%")
            print(f"   Correct: {response.get('correct')}/{response.get('total')}")
        
        return success, response

    def test_get_interview_questions(self):
        """Test fetching interview questions"""
        success, response = self.run_test(
            "Get Interview Questions",
            "GET",
            "interview-questions",
            200
        )
        
        if success and isinstance(response, dict):
            questions = response.get('questions', [])
            print(f"   Found {len(questions)} interview questions")
            if questions:
                print(f"   Sample question: {questions[0].get('question', '')[:50]}...")
        
        return success, response

    def test_submit_interview_response(self):
        """Test submitting interview response"""
        if not self.candidate_id:
            self.log_test("Submit Interview Response", False, "No candidate ID available")
            return False, {}
        
        # Get interview questions first
        success, questions_response = self.test_get_interview_questions()
        if not success:
            return False, {}
        
        questions = questions_response.get('questions', [])
        if not questions:
            self.log_test("Submit Interview Response", False, "No interview questions available")
            return False, {}
        
        # Submit response to first question
        first_question = questions[0]
        response_data = {
            'candidate_id': self.candidate_id,
            'question_id': first_question['id'],
            'question': first_question['question'],
            'answer': 'I have extensive experience working on challenging projects. In my previous role, I led a team to develop a machine learning system that improved efficiency by 30%. The main obstacles were data quality issues and tight deadlines, which we overcame through careful planning and collaboration.'
        }
        
        success, response = self.run_test(
            "Submit Interview Response",
            "POST",
            "interview-responses",
            200,
            data=response_data
        )
        
        if success and isinstance(response, dict):
            analysis = response.get('analysis', {})
            if analysis:
                print(f"   Communication Score: {analysis.get('communication_score')}%")
                print(f"   Clarity Score: {analysis.get('clarity_score')}%")
        
        return success, response

    def test_get_all_candidates(self):
        """Test fetching all candidates"""
        success, response = self.run_test(
            "Get All Candidates",
            "GET",
            "candidates",
            200
        )
        
        if success and isinstance(response, dict):
            candidates = response.get('candidates', [])
            print(f"   Found {len(candidates)} candidates")
        
        return success, response

    def test_get_candidate_details(self):
        """Test fetching specific candidate details"""
        if not self.candidate_id:
            self.log_test("Get Candidate Details", False, "No candidate ID available")
            return False, {}
        
        success, response = self.run_test(
            "Get Candidate Details",
            "GET",
            f"candidates/{self.candidate_id}",
            200
        )
        
        if success and isinstance(response, dict):
            candidate = response.get('candidate', {})
            print(f"   Candidate: {candidate.get('full_name')}")
            print(f"   Status: {candidate.get('final_status')}")
        
        return success, response

    def test_get_final_score(self):
        """Test fetching final score calculation"""
        if not self.candidate_id:
            self.log_test("Get Final Score", False, "No candidate ID available")
            return False, {}
        
        success, response = self.run_test(
            "Get Final Score",
            "GET",
            f"candidates/{self.candidate_id}/final-score",
            200
        )
        
        if success and isinstance(response, dict):
            print(f"   Overall Score: {response.get('overall_score')}%")
            print(f"   Decision: {response.get('decision')}")
            print(f"   Technical Score: {response.get('technical_score')}%")
            print(f"   Communication Score: {response.get('communication_score')}%")
        
        return success, response

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting IntelliSelect API Testing...")
        print(f"Base URL: {self.base_url}")
        print("=" * 60)
        
        # Test sequence
        tests = [
            self.test_root_endpoint,
            self.test_candidate_registration,
            self.test_get_test_questions,
            self.test_submit_test,
            self.test_get_interview_questions,
            self.test_submit_interview_response,
            self.test_get_all_candidates,
            self.test_get_candidate_details,
            self.test_get_final_score
        ]
        
        for test in tests:
            try:
                test()
            except Exception as e:
                print(f"❌ {test.__name__} - EXCEPTION: {str(e)}")
                self.tests_run += 1
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary:")
        print(f"   Tests Run: {self.tests_run}")
        print(f"   Tests Passed: {self.tests_passed}")
        print(f"   Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"   Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%" if self.tests_run > 0 else "   Success Rate: 0%")
        
        if self.candidate_id:
            print(f"   Created Candidate ID: {self.candidate_id}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = IntelliSelectAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())