import { getPriorityLabel } from "../../utils/constants";

export default function PriorityBadge({ priority }) {
  return (
    <span className={`priority-badge priority-${priority}`}>
      {getPriorityLabel(priority)}
    </span>
  );
}
