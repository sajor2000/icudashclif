"""ICU Analysis Crew for coordinating clinical pattern detection and family communication."""

from crewai import Crew, Task, Process
from ..agents.clinical_insights import create_clinical_insights_agent
from ..agents.family_communicator import create_family_communicator_agent
from typing import Dict, Any

class ICUAnalysisCrew:
    """Crew for analyzing ICU patient data and generating insights."""
    
    def __init__(self):
        """Initialize the crew with specialized agents."""
        self.clinical_agent = create_clinical_insights_agent()
        self.family_agent = create_family_communicator_agent()
        
    def create_clinical_analysis_task(self, hospitalization_id: str) -> Task:
        """Create task for clinical pattern analysis."""
        return Task(
            description=f"""
            Analyze ICU data for hospitalization {hospitalization_id} and identify patterns.
            
            Steps:
            1. Query hospitalization details to understand patient context
            2. Query lab results and identify trends in key values (hemoglobin, 
               creatinine, lactate, etc.)
            3. Query medications and identify dosing patterns, especially for 
               vasoactive drugs and sedation
            4. Query respiratory support and identify weaning or escalation patterns
            5. Summarize key patterns without making clinical interpretations
            
            Focus on:
            - Values trending up, down, or remaining stable
            - Medication dose changes (increasing, decreasing, stopped)
            - Respiratory support changes (weaning oxygen, changing modes)
            - Time patterns (recent changes vs. stable periods)
            
            Present findings as factual observations only.
            """,
            
            expected_output="""
            A structured analysis with sections for:
            - Lab Trends: Key lab values and their direction of change
            - Medication Patterns: Dose changes and timing
            - Respiratory Patterns: Support level changes
            - Overall Pattern Summary: High-level observations
            
            Each section should list specific findings with timestamps.
            """,
            
            agent=self.clinical_agent
        )
    
    def create_family_update_task(self, hospitalization_id: str) -> Task:
        """Create task for family-friendly communication."""
        return Task(
            description=f"""
            Create a family-friendly update about hospitalization {hospitalization_id}.
            
            Steps:
            1. Query the patient data to understand current status
            2. Translate medical information into simple language
            3. Focus on what families care about most: is the patient getting better, 
               staying the same, or having challenges
            4. Explain what the machines and medications are doing to help
            5. Use 5th-grade reading level throughout
            
            Guidelines:
            - Use simple words (medicine instead of medication, breathing machine 
              instead of ventilator)
            - Short sentences (maximum 15 words)
            - Positive tone when appropriate
            - Explain what numbers mean in everyday terms
            - Never give medical advice or interpretations
            """,
            
            expected_output="""
            A family-friendly update with:
            - How the patient is doing today
            - What the medical team is watching
            - What the machines are helping with
            - Any changes in medicines or treatments
            - Simple explanation of important numbers
            
            Written at 5th-grade reading level with caring, clear language.
            """,
            
            agent=self.family_agent
        )
    
    def analyze_patient(self, hospitalization_id: str) -> Dict[str, Any]:
        """Run complete analysis for a patient."""
        # Create tasks
        clinical_task = self.create_clinical_analysis_task(hospitalization_id)
        
        # Create crew for clinical analysis
        crew = Crew(
            agents=[self.clinical_agent],
            tasks=[clinical_task],
            process=Process.sequential,
            verbose=False
        )
        
        # Execute analysis
        result = crew.kickoff()
        
        return {
            "hospitalization_id": hospitalization_id,
            "clinical_insights": result.raw,
            "type": "clinical_analysis"
        }
    
    def create_family_update(self, hospitalization_id: str) -> Dict[str, Any]:
        """Generate family-friendly update."""
        # Create task
        family_task = self.create_family_update_task(hospitalization_id)
        
        # Create crew for family communication
        crew = Crew(
            agents=[self.family_agent],
            tasks=[family_task], 
            process=Process.sequential,
            verbose=False
        )
        
        # Execute update creation
        result = crew.kickoff()
        
        return {
            "hospitalization_id": hospitalization_id,
            "family_update": result.raw,
            "type": "family_communication",
            "reading_level": "5th grade"
        }