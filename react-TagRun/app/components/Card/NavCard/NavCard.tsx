import "./NavCard.css";
import "../IconCard/IconCard.css";



const NavCard = ({ Icon, Color, Name, Subtext }: { Icon?: React.ReactNode; Color: string; Name:String; Subtext: String; }) => {
  return (
    <div className="all-nav-cards-container">
      <div className="nav-card-container">
        <div className={`icon-box ${Color}`}>{Icon}</div>

        <div className="nav-card-text">
          <h5>{Name}</h5>
          <p className="subtext-navcard">{Subtext}</p>
        </div>
      </div>
    
    </div>
  );
};

export default NavCard;