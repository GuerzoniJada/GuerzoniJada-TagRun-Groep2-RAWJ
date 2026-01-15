import "./BasicButton.css";

interface BasicButtonProps {
  Text: string;
  onClick?: () => void;
}

const BasicButton = ({Text, onClick}: BasicButtonProps) => {
    return (
      <div className="basic-button-container">
        <button type="button" className="basic-button" onClick={onClick}>
          <h4>{Text}</h4>
        </button>
      </div>
    );
}
export default BasicButton;
