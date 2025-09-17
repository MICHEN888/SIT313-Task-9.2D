import "./foot.css"

function foot() {
    return (
        <div id="foot">
            <div className="email">
                SIGN UP FOR OUR DAILY INSIDER
                <input placeholder="Enter your email" />
                <button>Subscribe</button>
            </div>
            <div className="foot-body">
                <div className="message-list">
                    <ol>
                        <li><h3>Explore</h3></li>
                        <li>Home</li>
                        <li>Questions</li>
                        <li>Articles</li>
                        <li>Tutorials</li>
                    </ol>
                    <ol>
                        <li><h3>Support</h3></li>
                        <li>FAQs</li>
                        <li>Help</li>
                        <li>Contact Us</li>
                    </ol>
                    <ol>
                        <li><h3>Stay connected</h3></li>
                        <li className="stay">
                            <div>F</div>
                            <div>T</div>
                            <div>P</div>
                        </li>
                    </ol>
                </div>
            </div>
            <div className="foot-footer">
                <h2>MICHEN in 2025</h2>
                <ol>
                    <li>Privacy Policy</li>
                    <li>Terms</li>
                    <li>Code of conduct</li>
                </ol>
            </div>
        </div>
    )
}

export default foot;