document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // Particles Background Canvas
    // ==========================================================================
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');

    let particles = [];
    const maxParticles = 60;
    const connectionDistance = 120;
    const mouse = { x: null, y: null, radius: 100 };

    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.6;
            this.vy = (Math.random() - 0.5) * 0.6;
            this.size = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Boundary collision
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

            // Mouse interaction (repel)
            if (mouse.x !== null && mouse.y !== null) {
                let dx = this.x - mouse.x;
                let dy = this.y - mouse.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    let force = (mouse.radius - distance) / mouse.radius;
                    let angle = Math.atan2(dy, dx);
                    this.x += Math.cos(angle) * force * 2;
                    this.y += Math.sin(angle) * force * 2;
                }
            }
        }

        draw() {
            ctx.fillStyle = 'rgba(6, 182, 212, 0.45)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    const initParticles = () => {
        particles = [];
        for (let i = 0; i < maxParticles; i++) {
            particles.push(new Particle());
        }
    };
    initParticles();

    const animateParticles = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectionDistance) {
                    let opacity = (1 - (dist / connectionDistance)) * 0.15;
                    ctx.strokeStyle = `rgba(139, 92, 246, ${opacity})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animateParticles);
    };
    animateParticles();


    // ==========================================================================
    // Typewriter Effect
    // ==========================================================================
    const words = [
        "Conversational AI Platforms.",
        "Computer Vision Workflows.",
        "Agentic AI Architectures.",
        "Deep Learning Pipelines.",
        "Embedded IoT Integrations."
    ];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const typewriterEl = document.getElementById('typewriter-text');
    let typingSpeed = 100;

    const type = () => {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            typewriterEl.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50;
        } else {
            typewriterEl.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 100;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typingSpeed = 2000; // Pause at end of word
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typingSpeed = 400; // Pause before typing new word
        }

        setTimeout(type, typingSpeed);
    };

    if (typewriterEl) {
        setTimeout(type, 1000);
    }


    // ==========================================================================
    // Sticky Header & Navigation Links Scroll Tracking
    // ==========================================================================
    const header = document.querySelector('.header');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    const handleScroll = () => {
        // Sticky Header class addition
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Active Navigation Highlight
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll);


    // ==========================================================================
    // Mobile Navigation Menu Toggle
    // ==========================================================================
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('open');
            navMenu.classList.toggle('open');
        });

        // Close menu when clicking link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('open');
                navMenu.classList.remove('open');
            });
        });
    }


    // ==========================================================================
    // Scroll Reveal Intersection Observer
    // ==========================================================================
    const reveals = document.querySelectorAll('.scroll-reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Trigger skills animation specifically if skills section is revealed
                if (entry.target.id === 'skills') {
                    animateSkillsBars();
                }
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15
    });

    reveals.forEach(reveal => {
        revealObserver.observe(reveal);
    });

    const animateSkillsBars = () => {
        const skillProgresses = document.querySelectorAll('.skill-progress');
        skillProgresses.forEach(progress => {
            const targetWidth = progress.style.width;
            progress.style.width = '0%';
            setTimeout(() => {
                progress.style.width = targetWidth;
            }, 100);
        });
    };


    // ==========================================================================
    // Projects Filter System
    // ==========================================================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterVal = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                // Reset animation properties
                card.style.opacity = '0';
                card.style.transform = 'scale(0.8) translateY(20px)';
                
                setTimeout(() => {
                    if (filterVal === 'all' || category === filterVal) {
                        card.style.display = 'flex';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1) translateY(0)';
                        }, 50);
                    } else {
                        card.style.display = 'none';
                    }
                }, 300);
            });
        });
    });


    // ==========================================================================
    // Modals data & trigger mechanisms
    // ==========================================================================
    const projectDetails = {
        kelgent: {
            title: "Kelgent AI Agents",
            subtitle: "Intelligent Interview & Meeting Assistant Platform",
            description: "Kelgent is an end-to-end multi-agent framework designed to automate corporate technical evaluations and structure digital meetings with agentic intelligence.",
            bullets: [
                "<strong>Adaptive Interview Agent</strong>: Deployed Ollama locally combined with custom prompt architectures to assess candidate profiles dynamically, analyzing responses in real-time and adjusting question difficulty.",
                "<strong>Meeting Analysis Pipeline</strong>: Built transcription parsers that detect speaker switches, emotions, and action items, generating high-quality summaries.",
                "<strong>Multilingual Translation</strong>: Integrated the Bhashini API framework to handle translation, speech-to-text, and TTS in native regional languages (Malayalam, Hindi, English).",
                "<strong>Meeting Automation</strong>: Programmed headless Selenium browser sequences with anti-bot detection to join Zoom sessions, handle waiting rooms, and record audio feeds."
            ],
            tools: ["Python", "Flask", "Ollama LLM", "Selenium", "Bhashini API", "ChromaDB", "LlamaIndex", "PostgreSQL", "WebSockets"]
        },
        kelli: {
            title: "Kelli - Chatbot for Government Services",
            subtitle: "Conversational AI Platform for Citizen Welfare Lookup",
            description: "Kelli is a production-grade conversational AI assistant deployed to let citizens quickly understand schemes, policies, and welfare eligibility using natural language.",
            bullets: [
                "<strong>Robust RAG Architecture</strong>: Configured vector search algorithms using LlamaIndex and ChromaDB to extract context from thousands of government PDF circulars.",
                "<strong>LLM Redundancy Fallback</strong>: Built automated system routers that failover query tasks from Gemini API to local Ollama clusters during high external traffic periods.",
                "<strong>Multilingual Interactions</strong>: Implemented Google Cloud TTS/STT APIs alongside local transcription models to support voice query services at public kiosks.",
                "<strong>Face Recognition Verification</strong>: Deployed a localized secure authentication flow utilizing dlib and face_recognition libraries to log in administrators."
            ],
            tools: ["Python", "Flask", "LlamaIndex", "ChromaDB", "Gemini API", "Ollama", "Whisper", "dlib", "Docker", "PostgreSQL"]
        },
        surveillance: {
            title: "Smart Video Event Detection",
            subtitle: "Surveillance Monitoring with Contextual AI",
            description: "This project links standard video feeds (RTSP/Webcam streams) to real-time Vision-Language models to identify complex situations beyond simple motion detection.",
            bullets: [
                "<strong>Visual Anomaly Matching</strong>: Designed frame capture pipelines that feed frames into LLaVA and BLIP to generate descriptive sentences about live situations.",
                "<strong>Dynamic Query Scanner</strong>: Allowed operators to define queries (e.g. 'unattended backpack', 'person falling') and used text similarity to trigger alerts.",
                "<strong>Circular Ring Clip Recorder</strong>: Implemented an in-memory database buffer that logs and cuts video fragments 10s before and after an anomaly is verified.",
                "<strong>Distributed Inference</strong>: Scaled frame evaluation latency by offloading model operations to remote GPU APIs."
            ],
            tools: ["Python", "OpenCV", "LLaVA", "BLIP", "Flask", "PostgreSQL", "Jinja Templates", "GPU APIs"]
        },
        churn: {
            title: "Data Science & Forecasting Solutions",
            subtitle: "Solar Output Forecasting & Corporate Retention Engines",
            description: "A combination of machine learning pipelines built to deliver predictive analytics for corporate and energy operations.",
            bullets: [
                "<strong>Solar Output Regression</strong>: Deployed time-series forecasting models using historical climate datasets and alignment utilities.",
                "<strong>Churn Predictor</strong>: Implemented a Naive Bayes classifier reaching a 90% accuracy rating on historical customer behavior features.",
                "<strong>Streamlit Visual Dashboard</strong>: Created web-based dashboards featuring feature importance tables, correlation matrices, and forecasting trends."
            ],
            tools: ["Python", "Pandas", "Scikit-learn", "NumPy", "Streamlit", "Matplotlib"]
        },
        "iot-agri": {
            title: "AIoT Smart Agriculture System",
            subtitle: "Nutrient Deficiency Diagnostics & Soil Monitoring Node",
            description: "An AIoT system created to analyze leaf health and soil conditions using cost-effective embedded modules.",
            bullets: [
                "<strong>Deficiency Classification</strong>: Trained a CNN classifier (VGG16 architecture) on leaf imagery datasets to identify crop nutrient issues.",
                "<strong>Sensor Data Collector</strong>: Programmed ESP32/Raspberry Pi microcontrollers to record soil moisture, temperature, and nitrogen levels.",
                "<strong>Data Stream Integration</strong>: Streamed sensor measurements to a centralized dashboard for real-time farming suggestions."
            ],
            tools: ["Python", "Keras", "VGG16", "Raspberry Pi", "ESP32", "Arduino", "IoT Sensors"]
        },
        xai: {
            title: "Explainable AI & Advanced Deep Learning",
            subtitle: "Neural Net Interpretability Research",
            description: "A series of deep learning model implementations highlighting model interpretability and transparency techniques.",
            bullets: [
                "<strong>Explainability Integration</strong>: Applied SHAP and LIME to explain regression and classification decisions.",
                "<strong>Saliency Projections</strong>: Used Grad-CAM mapping to project attention areas within CNN layers during image processing tasks.",
                "<strong>Custom Net Topologies</strong>: Developed LSTM recurrent neural architectures and basic multi-head self-attention mechanisms."
            ],
            tools: ["TensorFlow", "Keras", "SHAP", "LIME", "Grad-CAM", "NumPy", "Scikit-learn"]
        }
    };

    const modalOverlay = document.getElementById('project-modal');
    const modalBodyContent = document.getElementById('modal-body-content');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const detailsTriggers = document.querySelectorAll('.project-details-trigger');

    const openModal = (projectId) => {
        const data = projectDetails[projectId];
        if (!data) return;

        // Construct HTML content
        let bulletsHTML = "";
        data.bullets.forEach(bullet => {
            bulletsHTML += `<li>${bullet}</li>`;
        });

        let toolsHTML = "";
        data.tools.forEach(tool => {
            toolsHTML += `<span>${tool}</span>`;
        });

        modalBodyContent.innerHTML = `
            <h3>${data.title}</h3>
            <div class="modal-subtitle">${data.subtitle}</div>
            
            <div class="modal-desc-title">Project Overview</div>
            <p>${data.description}</p>
            
            <div class="modal-desc-title">Key Accomplishments</div>
            <ul class="modal-bullets">
                ${bulletsHTML}
            </ul>
            
            <div class="modal-tools-title">Technologies Used</div>
            <div class="modal-tools-list">
                ${toolsHTML}
            </div>
        `;

        modalOverlay.classList.add('open');
        document.body.style.overflow = 'hidden'; // Lock scrolling
    };

    const closeModal = () => {
        modalOverlay.classList.remove('open');
        document.body.style.overflow = ''; // Unlock scrolling
    };

    detailsTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const projectId = trigger.getAttribute('data-project');
            openModal(projectId);
        });
    });

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }

    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
    }

    // Escape Key closes modal
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });


    // ==========================================================================
    // Contact Form Handling (Mock API Submissions)
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('form-submit-btn');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Set loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = `Sending... <i class="fa-solid fa-spinner fa-spin"></i>`;
            
            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;
            const subject = document.getElementById('form-subject').value;
            const message = document.getElementById('form-message').value;

            // Mocking server round-trip latency
            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = `Send Message <i class="fa-solid fa-paper-plane"></i>`;

                // Display visual success state
                formFeedback.classList.remove('error');
                formFeedback.classList.add('success');
                formFeedback.textContent = `Thank you, ${name}! Your message has been sent successfully. I will get back to you shortly.`;
                
                // Clear input forms
                contactForm.reset();

                // Clear success state after 6 seconds
                setTimeout(() => {
                    formFeedback.style.display = 'none';
                    formFeedback.classList.remove('success');
                }, 6000);
            }, 1200);
        });
    }
});
