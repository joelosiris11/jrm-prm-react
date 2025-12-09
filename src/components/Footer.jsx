import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-brand">
              <img src="/logo.png" alt="JRM Logo" className="footer-logo" />
              <div className="footer-brand-text">
                <p>Juventud Revolucionaria Moderna</p>
              </div>
            </div>
            <p className="footer-description">
              Construyendo el futuro de la República Dominicana a través de la participación 
              activa de los jóvenes en el proceso político y social del país.
            </p>
            <div className="footer-social">
              <a href="#" className="social-link" aria-label="Facebook">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" className="social-link" aria-label="Twitter">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="social-link" aria-label="Instagram">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" className="social-link" aria-label="YouTube">
                <i className="fab fa-youtube"></i>
              </a>
              <a href="#" className="social-link" aria-label="LinkedIn">
                <i className="fab fa-linkedin-in"></i>
              </a>
            </div>
          </div>
          
          <div className="footer-section">
            <h4>Enlaces Rápidos</h4>
            <ul className="footer-links">
              <li><Link to="/">Inicio</Link></li>
              <li><a href="#about">Acerca de JRM</a></li>
              <li><Link to="/registro-dirigente">Ser Dirigente</Link></li>
              <li><Link to="/registro-simpatizante">Ser Simpatizante</Link></li>
              <li><a href="#contact">Contacto</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Recursos</h4>
            <ul className="footer-links">
              <li><a href="#">Documentos Oficiales</a></li>
              <li><a href="#">Material Educativo</a></li>
              <li><a href="#">Videos Institucionales</a></li>
              <li><a href="#">Discursos y Declaraciones</a></li>
              <li><a href="#">Eventos Programados</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Información Legal</h4>
            <ul className="footer-links">
              <li><a href="#">Términos y Condiciones</a></li>
              <li><a href="#">Política de Privacidad</a></li>
              <li><a href="#">Tratamiento de Datos</a></li>
              <li><a href="#">Código de Ética</a></li>
              <li><a href="#">Transparencia</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Contacto</h4>
            <div className="footer-contact">
              <div className="contact-item">
                <i className="fas fa-map-marker-alt"></i>
                <span>Av. George Washington #601<br />Gazcue, Santo Domingo</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-phone"></i>
                <span>(809) 686-2121</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-envelope"></i>
                <span>info@prm.do</span>
              </div>
              <div className="contact-item">
                <i className="fas fa-globe"></i>
                <span>www.prm.do</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p>
              &copy; 2024 Juventud Revolucionaria Moderna (JRM) - Partido Revolucionario Moderno (PRM). 
              Todos los derechos reservados.
            </p>
            <div className="footer-credits">
              <span>Desarrollado con ❤️ para la democracia dominicana</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer

