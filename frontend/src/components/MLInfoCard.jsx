import './MLInfoCard.css'

export default function MLInfoCard() {
  return (
    <div className="ml-info-card">
      <div className="ml-info-header">
        <span className="ml-info-icon">🤖</span>
        <div>
          <h3 className="ml-info-title">How Our ML Works</h3>
          <p className="ml-info-sub">Content-Based Filtering Algorithm</p>
        </div>
      </div>
      <div className="ml-steps">
        <div className="ml-step">
          <div className="ml-step-num">1</div>
          <div>
            <strong>Feature Extraction</strong>
            <p>Title, overview, cast, director, genres are extracted for each movie</p>
          </div>
        </div>
        <div className="ml-step">
          <div className="ml-step-num">2</div>
          <div>
            <strong>TF-IDF Vectorization</strong>
            <p>Text features are converted to numerical vectors using Term Frequency–Inverse Document Frequency</p>
          </div>
        </div>
        <div className="ml-step">
          <div className="ml-step-num">3</div>
          <div>
            <strong>Cosine Similarity</strong>
            <p>Angle between movie vectors determines similarity — closer angle = more similar movies</p>
          </div>
        </div>
        <div className="ml-step">
          <div className="ml-step-num">4</div>
          <div>
            <strong>Ranked Results</strong>
            <p>Top-12 most similar Telugu movies are returned as recommendations</p>
          </div>
        </div>
      </div>
      <div className="ml-weights">
        <span className="ml-weight-chip">Director ×4</span>
        <span className="ml-weight-chip">Cast ×3</span>
        <span className="ml-weight-chip">Genre ×2</span>
        <span className="ml-weight-chip">Title ×2</span>
        <span className="ml-weight-chip">Overview ×1</span>
      </div>
    </div>
  )
}
