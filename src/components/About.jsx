import './About.css'

function About() {
  return (
    <section id="about" className="about">
      <div className="about-background-shape shape-1"></div>
      <div className="about-background-shape shape-2"></div>

      <div className="container">
        <div className="about-content">
          <div className="section-header">
            <div className="section-badge">
              <span className="badge-emoji">🇩🇴</span>
              <span>Identidad</span>
            </div>
            <h2 className="section-title">Acerca del <span className="text-gradient-primary">JRM</span></h2>
            <p className="section-subtitle">
              La Juventud Revolucionaria Moderna es el motor ⚡ que impulsa la transformación política y social de la República Dominicana.
            </p>
          </div>

          <div className="about-grid">
            <div className="about-card glass hover-lift">
              <div className="about-card-emoji">🎯</div>
              <h3>Nuestra Misión</h3>
              <p>
                Formar líderes jóvenes <strong>críticos y activos</strong> comprometidos con el desarrollo sostenible y la democracia participativa.
                ¡Somos el cambio que queremos ver! 🚀
              </p>
            </div>

            <div className="about-card glass hover-lift">
              <div className="about-card-emoji">👁️</div>
              <h3>Nuestra Visión</h3>
              <p>
                Ser la organización juvenil referente en <strong>innovación política</strong> y participación ciudadana.
                Construyendo un futuro donde todos cuenten. ✨
              </p>
            </div>

            <div className="about-card glass hover-lift">
              <div className="about-card-emoji">❤️</div>
              <h3>Nuestros Valores</h3>
              <ul className="values-list">
                <li>
                  <span className="value-icon">✨</span>
                  <strong>Transparencia</strong>
                </li>
                <li>
                  <span className="value-icon">🤝</span>
                  <strong>Participación</strong>
                </li>
                <li>
                  <span className="value-icon">🌈</span>
                  <strong>Inclusión</strong>
                </li>
                <li>
                  <span className="value-icon">🇩🇴</span>
                  <strong>Compromiso País</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About

