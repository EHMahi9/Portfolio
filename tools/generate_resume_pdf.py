import os
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.pdfgen import canvas
from pypdf import PdfReader

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            super().showPage()
        super().save()

    def draw_page_number(self, page_count):
        if page_count > 1:
            self.setFont("Helvetica", 8)
            self.setFillColor(colors.HexColor("#666666"))
            self.drawRightString(letter[0] - 36, 20, f"Page {self._pageNumber} of {page_count}")

def generate_pdf(output_path):
    # Margins: 36pt (0.5 in) left/right, 28pt top/bottom to guarantee 1-page fit
    doc = SimpleDocTemplate(
        output_path,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=28,
        bottomMargin=28
    )

    styles = getSampleStyleSheet()

    # Custom styles
    name_style = ParagraphStyle(
        'ResumeName',
        fontName='Helvetica-Bold',
        fontSize=17,
        leading=21,
        alignment=1, # Center
        textColor=colors.HexColor("#0f172a")
    )

    contact_style = ParagraphStyle(
        'ResumeContact',
        fontName='Helvetica',
        fontSize=8.2,
        leading=11.5,
        alignment=1,
        textColor=colors.HexColor("#334155")
    )

    section_heading = ParagraphStyle(
        'ResumeSectionHeading',
        fontName='Helvetica-Bold',
        fontSize=9.2,
        leading=12.5,
        textColor=colors.HexColor("#0369a1"),
        spaceAfter=2.5,
        spaceBefore=5.5
    )

    body_style = ParagraphStyle(
        'ResumeBody',
        fontName='Helvetica',
        fontSize=8.2,
        leading=11,
        textColor=colors.HexColor("#1e293b")
    )

    body_bold = ParagraphStyle(
        'ResumeBodyBold',
        fontName='Helvetica-Bold',
        fontSize=8.2,
        leading=11,
        textColor=colors.HexColor("#0f172a")
    )

    bullet_style = ParagraphStyle(
        'ResumeBullet',
        fontName='Helvetica',
        fontSize=7.8,
        leading=10.5,
        leftIndent=11,
        firstLineIndent=-7,
        textColor=colors.HexColor("#334155"),
        spaceAfter=1.2
    )

    sub_style = ParagraphStyle(
        'ResumeSub',
        fontName='Helvetica-Oblique',
        fontSize=7.8,
        leading=10,
        textColor=colors.HexColor("#475569"),
        spaceAfter=1.5
    )

    story = []

    # 1. Header
    story.append(Paragraph("EBNUL HASAN MAHI", name_style))
    story.append(Spacer(1, 2))
    
    contacts = (
        '<a href="mailto:ebnulhasanmahi001@gmail.com"><font color="#0284c7"><u>ebnulhasanmahi001@gmail.com</u></font></a> &bull; '
        '+880 1879 450 876 &bull; '
        '<a href="https://www.linkedin.com/in/ebnul-hasan-mahi/"><font color="#0284c7"><u>linkedin.com/in/ebnul-hasan-mahi</u></font></a> &bull; '
        '<a href="https://github.com/EHMahi9"><font color="#0284c7"><u>github.com/EHMahi9</u></font></a> &bull; '
        '<a href="https://www.ebnulhasanmahi.me"><font color="#0284c7"><u>ebnulhasanmahi.me</u></font></a>'
    )
    story.append(Paragraph(contacts, contact_style))
    story.append(Spacer(1, 4))
    story.append(HRFlowable(width="100%", thickness=0.75, color=colors.HexColor("#cbd5e1"), spaceAfter=4, spaceBefore=0))

    # 2. Professional Summary
    story.append(Paragraph("PROFESSIONAL SUMMARY", section_heading))
    summary_text = (
        "B.Sc. in Software Engineering undergraduate (DIU, CGPA: 3.67) building production web applications, "
        "role-based healthcare scheduling platforms, and evidence-grounded AI &amp; voice systems using "
        "TypeScript, Next.js, React, Python, FastAPI, PostgreSQL, and Docker."
    )
    story.append(Paragraph(summary_text, body_style))
    story.append(Spacer(1, 1))

    # 3. Technical Skills
    story.append(Paragraph("TECHNICAL SKILLS", section_heading))
    skills = [
        "<b>Core Full-Stack:</b> TypeScript, Next.js, React, Python, FastAPI, Node.js / Express, Tailwind CSS, SQL",
        "<b>AI &amp; Voice Systems:</b> Hybrid RAG (multilingual-e5-small, bge-reranker-v2-m3), OpenVoiceV2, IndicF5",
        "<b>Security &amp; Testing:</b> PBKDF2 / JWT RBAC, Atomic SQL Ledgers, Safety Triage, pytest, Vitest",
        "<b>Databases &amp; Infra:</b> PostgreSQL 16 (TLS), Alembic, Docker, Nginx, MySQL, MongoDB, Vercel, GitHub Actions"
    ]
    for s in skills:
        story.append(Paragraph(s, bullet_style))
    story.append(Spacer(1, 1))

    # 4. Featured Projects
    story.append(Paragraph("FEATURED PROJECTS", section_heading))

    # Project 1: Hospital Doctor Duty Roster
    p1_title = (
        "<b>Hospital Doctor Duty Roster</b> | <i>React, TypeScript, FastAPI, PostgreSQL, Docker</i> "
        "— <a href=\"https://hospital-doctor-duty-roster.vercel.app/\"><font color=\"#0284c7\"><u>Live Demo</u></font></a> | "
        "<a href=\"https://github.com/EHMahi9/hospital-doctor-duty-roster\"><font color=\"#0284c7\"><u>GitHub</u></font></a>"
    )
    story.append(Paragraph(p1_title, body_bold))
    story.append(Paragraph("Constraint-based healthcare shift scheduling platform with clinic exports", sub_style))
    story.append(Paragraph("&bull; Engineered conflict-free monthly doctor roster generation, fairness scoring, and leave workflows in PostgreSQL.", bullet_style))
    story.append(Paragraph("&bull; Built white-label clinic letterhead PDF/Excel exports, replacement advisor suggestions, and WhatsApp digests.", bullet_style))
    story.append(Spacer(1, 2.5))

    # Project 2: Dr. Md. Momenul Islam Health Assistant
    p2_title = (
        "<b>Dr. Md. Momenul Islam Health Assistant</b> | <i>React, TypeScript, FastAPI, PostgreSQL 16, Docker, RAG, OpenVoiceV2</i> "
        "— <a href=\"https://drmomenul.vercel.app/\"><font color=\"#0284c7\"><u>Live App</u></font></a> | "
        "<a href=\"https://www.ebnulhasanmahi.me/projects/dr-momenul-islam\"><font color=\"#0284c7\"><u>Case Study</u></font></a> | "
        "<a href=\"https://github.com/EHMahi9/Dr.-Md.-Momenul-Islam\"><font color=\"#0284c7\"><u>GitHub</u></font></a>"
    )
    story.append(Paragraph(p2_title, body_bold))
    story.append(Paragraph("Live two-tier bilingual health info platform, RBAC surgical study mode &amp; neural voice tribute", sub_style))
    story.append(Paragraph("&bull; Paired always-free anonymous NHS Health Info (119 chunks, Bangla/Banglish/EN) with RBAC Study Mode across 7,962 surgical chunks.", bullet_style))
    story.append(Paragraph("&bull; Integrated OpenVoiceV2 + IndicF5 voice sidecar, PostgreSQL 16 TLS, Nginx real-IP limits, and 120+ safety/RBAC/retrieval checks.", bullet_style))
    story.append(Spacer(1, 2.5))

    # Project 3: Multi-AI Autonomous Council
    p3_title = (
        "<b>Multi-AI Autonomous Council</b> | <i>Electron, TypeScript, React 19, Node.js, Security</i> "
        "— <a href=\"https://github.com/EHMahi9/Multi-AI-Orchestrator\"><font color=\"#0284c7\"><u>GitHub</u></font></a>"
    )
    story.append(Paragraph(p3_title, body_bold))
    story.append(Paragraph("Desktop multi-model consensus workstation coordinating ChatGPT, Gemini, DeepSeek &amp; Claude", sub_style))
    story.append(Paragraph("&bull; Built parallel fan-out, blind peer critique, and master synthesis with cross-framework DOM automation.", bullet_style))
    story.append(Paragraph("&bull; Enforced allowlisted commands, canonical PathGuard containment, and 133 passing automated tests.", bullet_style))
    story.append(Spacer(1, 2))

    # 5. Education & Training
    story.append(Paragraph("EDUCATION &amp; TRAINING", section_heading))
    edu1_title = "<b>Bachelor of Science in Software Engineering</b> — Daffodil International University (DIU)"
    story.append(Paragraph(edu1_title, body_bold))
    story.append(Paragraph("Current CGPA: 3.67 | Expected Graduation: 2028", sub_style))
    story.append(Spacer(1, 1.5))

    edu2_title = "<b>Full-Stack Web Development Training</b> — Programming Hero (Batch 14, In Progress)"
    story.append(Paragraph(edu2_title, body_bold))
    story.append(Paragraph("Intensive practical training covering modern JavaScript, React, Next.js, Node.js, Express, MySQL, and Web Architecture.", sub_style))

    doc.build(story, canvasmaker=NumberedCanvas)
    
    reader = PdfReader(output_path)
    page_count = len(reader.pages)
    file_size = os.path.getsize(output_path)
    print(f"PDF generated: {output_path}")
    print(f"Total Pages: {page_count} (Single page verified: {page_count == 1})")
    print(f"File Size: {file_size} bytes")

if __name__ == '__main__':
    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out = os.path.join(repo_root, 'public', 'assets', 'documents', 'resume.pdf')
    generate_pdf(out)
