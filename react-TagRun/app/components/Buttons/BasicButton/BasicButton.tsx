import "./BasicButton.css";

interface BasicButtonProps {
  Text: string;
  onClick?: () => void;
  disabled?: boolean;
}

const BasicButton = ({Text, onClick, disabled}: BasicButtonProps) => {
    return (
      <div className="basic-button-container">
        <button type="button" className="basic-button" onClick={onClick} disabled={disabled}>
          <h4>{Text}</h4>
        </button>
      </div>
    );
}
export default BasicButton;
