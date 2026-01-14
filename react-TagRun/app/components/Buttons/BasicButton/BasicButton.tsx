import "./BasicButton.css";

const BasicButton = ({Text}: {Text: string} ) => {
    return (
      <div className="basic-button-container">
        <button className="basic-button">
          <h4>{Text}</h4>
        </button>
      </div>
    );
}
export default BasicButton;
