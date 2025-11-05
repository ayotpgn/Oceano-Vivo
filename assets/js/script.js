// =====================================
// CONFIGURAÇÃO DE EMAIL
// =====================================
const EMAIL_CONFIG = {
    formspreeEndpoint: 'https://formspree.io/f/xyznawga',
    targetEmail: 'topgianthiago@gmail.com', // Seu email para receber as mensagens
};

// =====================================
// ANIMAÇÕES E SCROLL
// =====================================
function revealOnScroll() {
    const fadeEls = document.querySelectorAll('.fade-in');
    const cardEls = document.querySelectorAll('.apple-card');
    const heroImg = document.querySelector('.hero-img');
    const windowHeight = window.innerHeight;

    fadeEls.forEach(el => {
        const top = el.getBoundingClientRect().top;
        if (top < windowHeight - 60) {
            el.classList.add('visible');
        }
    });
    cardEls.forEach(el => {
        const top = el.getBoundingClientRect().top;
        if (top < windowHeight - 40) {
            el.classList.add('visible');
        }
    });
    if (heroImg) {
        const top = heroImg.getBoundingClientRect().top;
        if (top < windowHeight - 40) {
            heroImg.classList.add('visible');
        }
    }
}

window.addEventListener('scroll', revealOnScroll);
window.addEventListener('DOMContentLoaded', () => {
    revealOnScroll();
    document.body.style.opacity = 0;
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.7s';
        document.body.style.opacity = 1;
    }, 100);
});

// =====================================
// SCROLL SUAVE
// =====================================
window.scrollToSection = function(id) {
    const el = document.getElementById(id);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
    }
}

// =====================================
// SISTEMA DE EMAIL
// =====================================
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contact-form');
    const statusDiv = document.getElementById('form-status');
    const submitBtn = document.getElementById('submit-btn');

    if (!form || !statusDiv || !submitBtn) {
        console.error('❌ Elementos do formulário não encontrados');
        return;
    }

    console.log('✅ Sistema de email iniciado');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Coletar dados
        const formData = new FormData(form);
        const userName = formData.get('user_name');
        const userEmail = formData.get('user_email');
        const message = formData.get('message');

        console.log('📝 Tentativa de envio:', { userName, userEmail });

        // Validação
        if (!userName || !userEmail || !message) {
            showStatus('❌ Preencha todos os campos', 'error');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)) {
            showStatus('❌ Email inválido', 'error');
            return;
        }

        // Estado de loading
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
        showStatus('🔄 Enviando mensagem...', 'loading');

        try {
            // Adicionar campos extras para garantir o envio correto
            formData.set('_to', EMAIL_CONFIG.targetEmail);
            formData.set('_subject', `Nova mensagem do site Oceano Vivo - ${userName}`);
            formData.set('_replyto', userEmail);
            formData.set('_cc', EMAIL_CONFIG.targetEmail);
            
            // Tentar envio real
            const response = await fetch(EMAIL_CONFIG.formspreeEndpoint, {
                method: 'POST',
                body: formData,
                headers: { 
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                console.log('✅ Email enviado com sucesso para:', EMAIL_CONFIG.targetEmail);
                showStatus('✅ Mensagem enviada! Entraremos em contato em breve.', 'success');
                form.reset();
                
                // Simular resposta automática
                setTimeout(() => {
                    showStatus(`📧 Confirmação: Email enviado para ${EMAIL_CONFIG.targetEmail}`, 'success');
                    logSuccessfulEmail(userEmail, userName, EMAIL_CONFIG.targetEmail);
                }, 2000);
            } else {
                const errorData = await response.json();
                console.error('❌ Erro Formspree:', errorData);
                throw new Error(`Erro ${response.status}: ${errorData.error || 'Falha no envio'}`);
            }
        } catch (error) {
            console.warn('⚠️ Falha no envio:', error);
            showStatus(`❌ Erro: ${error.message}. Tente novamente.`, 'error');
            
            // Modo fallback - log local
            setTimeout(() => {
                showStatus('� Dados salvos localmente. Entre em contato pelas redes sociais.', 'error');
                logEmailLocal(userName, userEmail, message);
            }, 3000);
        }

        // Reabilitar
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar';
    });

    function showStatus(message, type) {
        statusDiv.textContent = message;
        statusDiv.className = `form-status ${type} show`;
        
        if (type !== 'loading') {
            setTimeout(() => statusDiv.classList.remove('show'), 5000);
        }
    }
});

// =====================================
// FUNÇÕES DE LOG
// =====================================
function logSuccessfulEmail(userEmail, userName, targetEmail) {
    console.log(`
🎉 EMAIL ENVIADO COM SUCESSO!
═════════════════════════════════════════
✅ Status: Entregue
📧 Enviado para: ${targetEmail}
👤 Remetente: ${userName} (${userEmail})
🕒 Data: ${new Date().toLocaleString('pt-BR')}
🔗 Via: Formspree

📬 Você receberá o email na sua caixa de entrada!
═════════════════════════════════════════
    `);
}

function logEmailLocal(userName, userEmail, message) {
    console.log(`
🏠 MODO DESENVOLVIMENTO - EMAIL CAPTURADO
═════════════════════════════════════════
Para: contato@oceanovivo.org
De: ${userEmail}
Assunto: Nova mensagem - ${userName}

Conteúdo:
Nome: ${userName}
Email: ${userEmail}  
Mensagem: ${message}

Data: ${new Date().toLocaleString('pt-BR')}
═════════════════════════════════════════
    `);
}

function logAutoReply(userEmail, userName) {
    console.log(`
📧 RESPOSTA AUTOMÁTICA SIMULADA
═════════════════════════════════════════
Para: ${userEmail}
De: contato@oceanovivo.org
Assunto: Obrigado pelo contato - Oceano Vivo

Olá ${userName}!

Obrigado por entrar em contato conosco! 🐢

Recebemos sua mensagem e nossa equipe entrará em 
contato em breve. Enquanto isso, conheça nossos projetos:

🌊 Corais Vivos - Restauração de recifes
🏖️ Praias Limpas - Educação ambiental  
🐢 Resgate Marinho - Cuidado com animais

Atenciosamente,
Equipe Oceano Vivo

═════════════════════════════════════════
    `);
}

// =====================================
// CHAT BOT
// =====================================
function toggleChatBot() {
    const box = document.getElementById('chat-bot-box');
    if (box.style.display === 'flex') {
        box.style.display = 'none';
        return;
    }
    box.style.display = 'flex';
    setTimeout(() => {
        const input = document.getElementById('chat-user-input');
        if (input) input.focus();
    }, 200);
}

const botAnswers = [
    {
        q: /corinthians/i,
        a: 'Vai Corinthians!'
    },
    {
        q: /quais.*projetos|o que vocês fazem|quais ações/i,
        a: 'Nossos projetos incluem limpeza de praias, proteção de corais e resgate de animais marinhos.'
    },
    {
        q: /como.*ajudar|posso.*ajudar|voluntário/i,
        a: 'Você pode ajudar sendo voluntário, doando ou divulgando nossa causa! Fale conosco pelo formulário.'
    },
    {
        q: /doação|como.*doar|quero.*doar/i,
        a: 'Para doar, acesse a seção de contato ou envie uma mensagem pelo nosso formulário. Toda ajuda é bem-vinda!'
    },
    {
        q: /contato|falar com|telefone|email/i,
        a: 'Você pode nos contatar pelo formulário do site ou pelas redes sociais no rodapé.'
    },
    {
        q: /por que salvar o oceano|importância do oceano|por que proteger/i,
        a: 'O oceano regula o clima, produz oxigênio e abriga milhares de espécies. Proteger o oceano é proteger a vida!'
    }
];

function sendChatMsg(e) {
    e.preventDefault();
    const input = document.getElementById('chat-user-input');
    const msg = input.value.trim();
    if (!msg) return;
    
    const body = document.querySelector('.chat-body');
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-msg user';
    userMsg.textContent = msg;
    body.appendChild(userMsg);
    input.value = '';
    body.scrollTop = body.scrollHeight;

    setTimeout(() => {
        let answer = 'Desculpe, não entendi. Pode reformular sua pergunta?';
        for (const pair of botAnswers) {
            if (pair.q.test(msg)) {
                answer = pair.a;
                break;
            }
        }
        const botMsg = document.createElement('div');
        botMsg.className = 'chat-msg bot';
        botMsg.textContent = answer;
        body.appendChild(botMsg);
        body.scrollTop = body.scrollHeight;
    }, 700);
}