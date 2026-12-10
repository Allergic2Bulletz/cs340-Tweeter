// AI-assisted: see AI-ATTRIBUTION.md
import { AwsDAOFactory } from "../model/dao/AwsDAOFactory";
import { DAOFactory } from "../model/dao/DAOFactory";

// The one place that chooses the database implementation. Handlers pass this
// factory to the services; switching databases means changing only this line.
export const daoFactory: DAOFactory = new AwsDAOFactory();
