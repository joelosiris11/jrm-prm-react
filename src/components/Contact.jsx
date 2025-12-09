import { useState } from 'react'
import './Contact.css'

function Contact() {
  const [formData, setFormData] = useState({
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    contact_subject: '',
    contact_message: ''
  })
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Aquí iría la lógica de envío real
    console.log('Formulario enviado:', formData)
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setFormData({
        contact_name: '',
        contact_email: '',
        contact_phone: '',
        contact_subject: '',
        contact_message: ''
      })
    }, 3000)
  }

  return (
    <section id="contact" className="contact">
      <div className="container">
        <div className="contact-content">
          <div className="section-header">
            <div className="section-badge">
              <span className="badge-emoji">📱</span>
              <span>Conéctate</span>
            </div>
            <h2 className="section-title">Contáctanos</h2>
            <p className="section-subtitle">
              ¿Tienes preguntas? ¡Estamos aquí para ayudarte! Escríbenos y te responderemos volando 🚀
            </p>
          </div>

          <div className="contact-wrapper glass-dark">
            <div className="contact-info">
              <h3 className="info-title">Información de Contacto</h3>
              <p className="info-text">Encuéntranos en nuestras oficinas o a través de nuestros canales digitales.</p>

              <div className="info-items">
                <div className="info-item">
                  <div className="info-icon">📍</div>
                  <div className="info-details">
                    <h4>Visítanos</h4>
                    <p>Av. George Washington #601, Santo Domingo</p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">📞</div>
                  <div className="info-details">
                    <h4>Llámanos</h4>
                    <p><a href="tel:8096862121">(809) 686-2121</a></p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">📧</div>
                  <div className="info-details">
                    <h4>Escríbenos</h4>
                    <p><a href="mailto:jrm@prm.do">jrm@prm.do</a></p>
                  </div>
                </div>
              </div>

              <div className="social-connect">
                <h4>Síguenos</h4>
                <div className="social-icons">
                  <a href="#" className="social-icon"><i className="fab fa-instagram"></i></a>
                  <a href="#" className="social-icon"><i className="fab fa-twitter"></i></a>
                  <a href="#" className="social-icon"><i className="fab fa-facebook-f"></i></a>
                  <a href="#" className="social-icon"><i className="fab fa-tiktok"></i></a>
                </div>
              </div>
            </div>

            <div className="contact-form-wrapper">
              {submitted ? (
                <div className="success-message-modern">
                  <div className="success-icon">✨</div>
                  <h3>¡Mensaje Enviado!</h3>
                  <p>Gracias por contactarnos. Te responderemos pronto.</p>
                </div>
              ) : (
                <form className="contact-form-modern" onSubmit={handleSubmit}>
                  <div className="form-group-modern">
                    <label htmlFor="contact_name">Nombre Completo</label>
                    <input
                      type="text"
                      id="contact_name"
                      name="contact_name"
                      value={formData.contact_name}
                      onChange={handleChange}
                      required
                      placeholder="Tu nombre aquí"
                      className="input-modern"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group-modern">
                      <label htmlFor="contact_email">Email</label>
                      <input
                        type="email"
                        id="contact_email"
                        name="contact_email"
                        value={formData.contact_email}
                        onChange={handleChange}
                        required
                        placeholder="ejemplo@email.com"
                        className="input-modern"
                      />
                    </div>
                    <div className="form-group-modern">
                      <label htmlFor="contact_phone">Teléfono</label>
                      <input
                        type="tel"
                        id="contact_phone"
                        name="contact_phone"
                        value={formData.contact_phone}
                        onChange={handleChange}
                        placeholder="(809) 000-0000"
                        className="input-modern"
                      />
                    </div>
                  </div>

                  <div className="form-group-modern">
                    <label htmlFor="contact_message">Mensaje</label>
                    <textarea
                      id="contact_message"
                      name="contact_message"
                      rows="4"
                      value={formData.contact_message}
                      onChange={handleChange}
                      required
                      placeholder="¿En qué podemos ayudarte?"
                      className="input-modern"
                    ></textarea>
                  </div>

                  <button type="submit" className="btn btn-primary btn-full btn-glow">
                    <span>Enviar Mensaje</span>
                    <i className="fas fa-paper-plane"></i>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contact

