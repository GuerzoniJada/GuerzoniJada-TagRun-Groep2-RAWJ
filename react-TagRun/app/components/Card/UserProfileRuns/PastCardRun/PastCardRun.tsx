import "./PastCardRun.css";


const PastRunCard = ({Date, Time}:{Date:String; Time: String;}) => {
    return (
        <div className="past-run-card-container">
            <div className="card-header">
                <h5>{Date}</h5>
                <div className="Best-Badge">
                    <h6 className="Best-Badge-Tekst">Beste</h6>
                </div>
            </div>
            <div className="card-subtext">
                <h6>{Time}</h6>
                
            </div>

            
            
        </div>
    );
}   

export default PastRunCard;