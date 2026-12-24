// Mock D. Original workplace cases and concept checks, keyed independently of display order.
// Entries pair each option with its feedback so review stays correct after shuffling.
{
  // Additional reading keys follow the printed page convention in lessons.js.
  Object.assign(READINGS, {
    "110a": ["Figure 25","Process and data flow matrix"],
    "113": ["Figure 27","Data dependencies between capabilities"],
    "134a": ["1.3.3.3.2.3","Identifying relationships"],
    "156a": ["2.2.2","Deriving models from an existing system"],
    "191": ["2.2.1.1","Storage requirements"],
    "197": ["2.2.4.1","Database service levels"],
    "249": ["4.6","Removing sensitive document metadata"],
    "264a": ["1.3.2.4","Asynchronous interaction"],
    "265a": ["1.3.2.5","Synchronous interaction"],
    "271a": ["1.3.7.6","Recognising patterns across events"],
    "301": ["1.3.4","Mapping electronic information sources"],
    "338a": ["1.3.2.5","Reference values for calculations"],
    "365a": ["1.3.4","Approaches to data warehousing"],
    "372a": ["1.3.8.2","Tracking changes during batch loads"],
    "488": ["2.6.3","Evaluating analytical models"],
    "489": ["2.7","Deployment and monitoring"]
  });
  function item(id, topic, kind, refs, q, a, options, example) {
    const opts = options.map(([text]) => text);
    const why = options[a][1];
    QUESTIONS.push({ id, topic: TOPICS[topic].name, mock: true, paper: 'D', kind, refs, q, opts, a, why });
    CHOICE_NOTES[id] = options.filter((_, i) => i !== a).map(([, note]) => note);
    MOCK_EXAMPLES[id] = example;
  }

  item("MD-001", 0, "scenario", [92,403],
    "A ferry operator counts a cancellation when a sailing is withdrawn. Its insurer counts one only after a refund. Both definitions are valid for their purposes. What should the business glossary team do?", 4, [
      ["Adopt the definition used in the audited accounts","An audited measure has authority for its stated purpose only."],
      ["Use whichever definition covers more sailings","A larger count does not settle the meaning of a cancellation."],
      ["Replace both definitions with a common status code","A shared code can hide the difference between the two events."],
      ["List the two terms as exact synonyms","A withdrawn sailing may still be awaiting a refund."],
      ["Link the terms and specify when to use each one","The two events occur at different times. A reader needs to know which event each report counts and how they relate."]
    ], "A university distinguishes applicants offered a place from applicants who have accepted. Both counts are useful when labelled clearly.");

  item("MD-002", 0, "scenario", [89,76],
    "The customer and product stewards cannot agree who may change a shared eligibility rule. Their charter gives domain owners local authority and reserves cross-domain disputes for a joint business decision. Which body should settle the dispute?", 2, [
      ["The team operating the eligibility service","Operating a service gives the team implementation responsibilities."],
      ["The project steering group for the release","Its mandate is delivery of the project. Shared business rules require the designated governance body."],
      ["The enterprise data governance council","The council can represent both domains and settle a shared rule. Local ownership alone cannot resolve competing claims to a cross-domain decision."],
      ["The owner of the customer domain","This decision extends beyond the customer domain."],
      ["The enterprise architecture review board","Architecture review can identify impacts and provide advice."]
    ], "If two departments cannot settle a shared reporting rule, their agreed escalation path determines where the decision goes.");

  item("MD-003", 0, "scenario", [82,84],
    "A new chief data officer has funding for one governance pilot. Sales blames customer data for lost orders. Operations blames delivery delays. Neither has measured the problem. What should happen FIRST?", 0, [
      ["Measure the causes and costs of failed orders","A pilot needs a business problem it can influence. Checking actual failures gives the sponsor a basis for choosing and measuring the work."],
      ["Appoint a delivery manager to own the pilot","This commits the programme to one explanation too early."],
      ["Launch a customer data cleansing campaign","This assumes the sales team has diagnosed the problem correctly."],
      ["Select a catalogue covering both departments","A catalogue may help discovery but the cause is still unknown."],
      ["Agree on a target for the number of stewards","Headcount does not identify which failure is costly."]
    ], "A bank samples abandoned applications before deciding whether to invest in address checks or shorter approval queues.");

  item("MD-004", 0, "scenario", [79,78],
    "A hospital has approved a definition for an inpatient admission. A billing specialist now reviews borderline cases with ward staff, records agreed examples and maintains the business rule. Which role is the specialist performing?", 1, [
      ["Enterprise architect","The task concerns day-to-day interpretation within one domain."],
      ["Business data steward","The work needs domain knowledge and ongoing care of a business rule. Approval of the definition has already taken place."],
      ["Data owner","Accountability for approving the definition is distinct from maintaining examples."],
      ["Technical data steward","This role would help implement the rule in the billing system."],
      ["Database administrator","Database operation is outside the task described."]
    ], "A loan officer who maintains the rules for overdue status and investigates exceptions is performing business stewardship.");

  item("MD-005", 0, "scenario", [91,93],
    "A regulator requires a bank to explain how its policy on customer identification is carried out at branches. Which document would BEST show the sequence staff must follow when a document fails verification?", 1, [
      ["A standard for customer identifier formats","A format standard specifies what acceptable identifiers look like."],
      ["The branch procedure for identity checks","A procedure tells staff what to do next, including the steps for handling a failed check."],
      ["A policy on customer due diligence","The policy establishes the obligation at a higher level."],
      ["A matrix of approval authorities","The matrix names decision makers without necessarily describing the sequence."],
      ["A register of failed identity checks","The register records incidents that have already occurred."]
    ], "A retention policy sets an obligation. The disposal procedure explains how staff check for holds, request approval and record destruction.");

  item("MD-006", 0, "scenario", [95,96],
    "A council wants to know whether its new escalation process is working. The number of reported issues doubled after anonymous reporting was introduced. Which measure best isolates the speed of resolution?", 0, [
      ["Median time to close cases within each severity group","Measuring elapsed time within similar severity groups separates resolution speed from the change in reporting volume. Check open cases separately for backlogs."],
      ["Percentage of council meetings attended by owners","Attendance measures participation."],
      ["Percentage of cases entered through the new channel","This measures uptake of the reporting channel."],
      ["Weighted count of issues submitted by each branch","Reporting channels influence how many cases enter the process."],
      ["Number of escalations closed during the quarter","Throughput can rise while individual cases take longer."]
    ], "Compare the time to resolve routine address errors before and after a new workflow, keeping urgent fraud cases in a separate group.");

  item("MD-007", 0, "scenario", [76,93],
    "A governance office writes policies, convenes meetings and now approves exceptions on behalf of absent owners. Its charter gives it only a coordination role. What is the main governance weakness?", 4, [
      ["The process lacks a single technical repository","Central storage would improve retrieval while leaving the authority gap."],
      ["The organisation needs more technical stewards","Technical capacity cannot confer approval rights."],
      ["The exceptions should be classified by business domain","Classification helps routing but does not authorise the office."],
      ["The exceptions lack a common assessment method","The facts show a gap in authority. They give no evidence about assessment methods."],
      ["The office is making decisions beyond its mandate","The office can prepare decisions. It needs an explicit mandate before assuming another role’s approval rights."]
    ], "A committee secretary can record a vote. Signing on behalf of an absent voting member requires separate authority.");

  item("MD-008", 0, "scenario", [77,526],
    "A retail group is moving from independent regional governance to a federated model. Which newly proposed arrangement is LEAST consistent with that goal?", 4, [
      ["A council settles disputes over enterprise standards","Shared escalation is part of coordinated governance."],
      ["Regions nominate representatives to a common working group","Representation connects local and enterprise decision making."],
      ["Regional stewards manage locally defined product attributes","Local operational responsibilities are compatible with federation."],
      ["Local policies add controls required by regional law","Local additions can coexist with the common baseline."],
      ["Regions may change shared codes without consulting each other","Federation preserves shared decisions while giving domains authority over local matters. Uncoordinated changes to common identifiers undermine that agreement."]
    ], "A national network can mandate a shared facility code while allowing each region to choose additional local service categories.");

  item("MD-009", 0, "scenario", [88,447],
    "A permit office has received 40 complaints about inconsistent expiry dates. The same applications appear in several complaints. What should a steward do before reporting how many distinct cases require resolution?", 3, [
      ["Keep only the first complaint from each office","This could remove evidence of additional affected permits."],
      ["Treat each complaint as a separate data defect","Several complaints may describe the same error."],
      ["Count distinct people who submitted complaints","One person can report several affected permits."],
      ["Group reports by permit and underlying issue","One defect can generate many reports. Keeping the links preserves the evidence and allows separate counts of complaints, affected permits and causes."],
      ["Group the complaints by the date received","Time of reporting does not identify a common defect."]
    ], "Six support tickets may all describe one faulty district code propagated to three systems. The ticket and defect counts answer different questions.");

  item("MD-010", 0, "scenario", [87,530],
    "An insurer has approved a standard for recording claims. A pilot shows that staff understand the rule but cannot follow it because the screen requires an old code. What should the rollout team prioritise?", 3, [
      ["Repeat the training for every claims officer","The staff already understand the rule."],
      ["Issue a more detailed policy statement","A clearer statement would leave the screen unchanged."],
      ["Assign additional staff to review rejected claims","More reviewers would treat the consequences after entry."],
      ["Pilot a revised entry screen with claims staff","The barrier is built into everyday work. A pilot of the revised screen can show whether staff can actually apply the approved rule."],
      ["Publish compliance rankings for the branches","Rankings would reflect the defective workflow."]
    ], "If a required field is absent from a registration form, adding the field and testing the new form is more useful than another reminder.");

  item("MD-011", 0, "concept", [74,69],
    "Which activity most clearly represents the oversight function of data governance?", 2, [
      ["Mapping product attributes to a common schema","This implements an integration design."],
      ["Implementing a masking rule in a reporting view","This implements a security control."],
      ["Checking whether teams follow approved data policies","Oversight checks whether the organisation is following the direction it has set. Other roles perform the operational work being reviewed."],
      ["Scheduling the monthly reconciliation process","Scheduling coordinates operational execution."],
      ["Resolving duplicate rows in a customer file","This carries out a quality or master data task."]
    ], "A council reviews evidence that access is recertified. The access team performs the actual recertification.");

  item("MD-012", 1, "scenario", [130,132],
    "A booking can exist before a driver is assigned. Once assigned, it has one driver at a time. A driver can have several bookings. What multiplicity belongs at the Driver end for a single current booking?", 1, [
      ["1..many","This both requires a driver and allows several."],
      ["0..1","Read the relationship from one booking. An unassigned booking has zero drivers and an assigned booking has one."],
      ["0..many","This would allow multiple simultaneous drivers for one booking."],
      ["2..many","This would require at least two drivers per booking."],
      ["1..1","This would prevent the creation of unassigned bookings."]
    ], "A support ticket can wait unassigned and later have one current handler. The same optional single relationship applies.");

  item("MD-013", 1, "scenario", ["132a",153],
    "A distributor records which supplier may deliver which product to which depot. A supplier approved for a product at one depot may be barred from delivering it to another. Which fact must the model preserve?", 0, [
      ["Which supplier may send which product to which depot","Permission depends on all three participants together. Separate pairwise permissions can imply deliveries that were never approved."],
      ["The list of products each supplier can provide","This loses the depot restriction."],
      ["The list of products accepted at each depot","This loses the supplier restriction."],
      ["Three independent sets of pairwise approvals","A supplier and product may each be permitted at a depot in different combinations."],
      ["The list of suppliers approved at each depot","This loses the product restriction."]
    ], "A clinician may perform a procedure only at a particular facility. Qualifications, employment and facility capability alone do not prove the three-way permission.");

  item("MD-014", 1, "scenario", [133,154],
    "Each room number is unique within a building. Building codes are unique across campus. The same room number occurs in many buildings. Which is the minimal business identifier for a room?", 3, [
      ["Building code and floor number","Several rooms may share one floor."],
      ["Room number and floor number","The same pair can occur in another building."],
      ["Room number alone","The number repeats across different buildings."],
      ["Building code and room number","Both components are needed. Building code supplies the scope in which the room number is unique."],
      ["Building code, floor number and room number","Floor is redundant because the room number is already unique within its building."]
    ], "A seat number can identify a seat within one coach. The coach number is also needed to locate that seat across a train.");

  item("MD-015", 1, "scenario", [153,130],
    "A contractor may return to the same site for several separate assignments. Each assignment has one start date, one end date and its own agreed rate. Where should the agreed rate be stored?", 2, [
      ["On the site’s master record","One site can pay different rates to different contractors."],
      ["On the contractor’s master record","One contractor may work at different rates."],
      ["On each assignment for that site","The rate depends on a particular spell of work. A repeating association needs its own identity or a key that distinguishes each occurrence."],
      ["On a calendar entry for the start date","Unrelated assignments can begin on the same day."],
      ["On the unique contractor and site pair","The pair alone cannot distinguish separate assignments over time."]
    ], "A vehicle can be rented to the same customer twice at different prices. The price belongs to the rental agreement.");

  item("MD-016", 1, "scenario", ["134a",133],
    "A purchase order line is identified by OrderID and LineNumber. OrderID also references the parent order. What makes the relationship identifying?", 1, [
      ["The order may have more than one line","Multiplicity does not determine how the line is identified."],
      ["The order key is part of the line’s primary key","The line needs the order identifier to establish its own identity. Mandatory participation alone would not establish this."],
      ["Deleting an order also deletes its lines","Deletion behaviour is a separate referential action."],
      ["Line numbers are assigned in ascending order","Numbering sequence does not define the relationship type."],
      ["Every line must reference an existing order","A mandatory foreign key can sit outside the child’s primary key."]
    ], "If a child table uses a globally unique LineID and stores OrderID only as a foreign key, the relationship can be mandatory and non-identifying.");

  item("MD-017", 1, "scenario", [149,153],
    "A table contains ProductID, CategoryID and CategoryName. ProductID is the only candidate key. CategoryID determines CategoryName, and categories have many products. Which risk would moving category details to a separate table address?", 4, [
      ["Recording a category outside its effective dates","The stated dependency contains no temporal rule."],
      ["Allocating the same ProductID twice","The existing candidate key already addresses duplicate identifiers."],
      ["Creating two products with identical descriptions","Description uniqueness is unrelated to the given dependency."],
      ["Assigning a product to an unauthorised category","Determining permitted assignments requires an additional business rule."],
      ["Renaming a category in only some product rows","The same category name is repeated for every product in the category. Storing that fact once removes the risk of conflicting names after a partial update."]
    ], "When several employees share one office, storing the office address once avoids changing a separate copy for each employee.");

  item("MD-018", 1, "scenario", [150,143],
    "Every insurance policy is either a vehicle policy or a home policy. A single policy cannot be both. Which subtype constraints capture these rules?", 2, [
      ["Partial and overlapping","This would allow both unclassified and multiply classified policies."],
      ["Complete and overlapping","Overlapping permits membership in both groups."],
      ["Complete and disjoint","Complete means every policy must be classified. Disjoint means a policy cannot belong to both subtypes."],
      ["Disjoint with completeness unspecified","This prevents dual membership but leaves open whether every policy is classified."],
      ["Partial and disjoint","Partial permits a policy outside both groups."]
    ], "A pass must be either a day pass or an annual pass. Exactly one category applies to every issued pass.");

  item("MD-019", 1, "scenario", [145,144],
    "An analyst’s model names attributes, defines their meaning and marks candidate identifiers. It avoids vendor-specific types and storage decisions. Which addition would move it most clearly into physical design?", 0, [
      ["A partition scheme for the selected database engine","Physical design specifies how a chosen platform will store or access the model. The other choices can be expressed independently of technology."],
      ["A definition of outstanding balance","Business meaning can be stated without a platform."],
      ["An alternate identifier for each customer","Alternate identifiers can be part of logical identity rules."],
      ["A mandatory relationship between customer and account","Participation rules belong in the business model."],
      ["A list of permitted account status values","A value domain can be defined logically."]
    ], "Defining that an order must have a date is logical. Choosing monthly range partitions for the order table is physical.");

  item("MD-020", 1, "scenario", [131,"130a"],
    "A ministry needs to record that one organisational unit reports to another. The number of levels differs between branches, and both units share the same attributes. Which structure models the reporting line directly?", 4, [
      ["A separate entity type for each branch depth","A fixed set of levels would constrain future reorganisations."],
      ["An ordered list of all ancestors for each unit","Repeated names duplicate the hierarchy and obscure the immediate parent."],
      ["A subtype for each management level","Being at a different level is a role in the hierarchy and may change."],
      ["A ternary relationship among three unit levels","A direct reporting line requires only the two roles."],
      ["A relationship from one unit to another unit","The same entity type takes the roles of parent and subordinate. Repeating that relationship allows any number of levels."]
    ], "A catalogue category can have a parent category. Both ends of the link use the Category entity.");

  item("MD-021", 1, "scenario", [134,334],
    "Two forms capture a shipment temperature unit. One accepts C or F. The other permits any two letters, including ZZ. Which model component should be shared to express the allowable values?", 2, [
      ["A shared default temperature unit","A default fills an omitted value and leaves invalid entries possible."],
      ["A common character data type","A type and length still admit meaningless codes."],
      ["A shared attribute value domain","A domain defines the permitted set of values. Having space for a code does not establish which codes have a recognised meaning."],
      ["A unique key on each temperature reading","Uniqueness distinguishes readings rather than validating their units."],
      ["A common attribute display name","The same label can be backed by different validation rules."]
    ], "Two systems can both store a three-character currency field yet require one governed set of allowable currency codes.");

  item("MD-022", 1, "concept", ["156a",152],
    "Which modelling activity starts with an existing implementation and derives a representation of its structure?", 2, [
      ["Dimensional modelling","This organises information for measures and analysis."],
      ["Data abstraction","Abstraction generalises concepts and does not specify the direction of derivation."],
      ["Reverse engineering","The direction is from implemented database objects back to a model that can be inspected and refined."],
      ["Forward engineering","This starts from a design and produces implementation structures."],
      ["Normalisation","This analyses dependencies and redundancy."]
    ], "A team inherits a payroll database and uses its table definitions and constraints to reconstruct an entity relationship diagram.");

  item("MD-023", 2, "scenario", [430,454],
    "A benefits register contains 1,000 records. A guardian ID is required only for the 200 minors. Twenty minors lack the ID and no adult has one. What is the completeness score for this requirement?", 3, [
      ["98%","This treats all exempt adult rows as successful required checks."],
      ["10%","This is the missing rate among the minors."],
      ["82%","This is the fraction of all rows without an ID, including exempt adults."],
      ["90%","There are 180 supplied IDs among 200 eligible records. Divide 180 by 200. Adults are outside the rule’s scope."],
      ["18%","This divides the supplied IDs by all records, including adults."]
    ], "If a customs field applies only to 50 imports and 45 have it, completeness is 90% even when the file also contains domestic shipments.");

  item("MD-024", 2, "scenario", [431,429],
    "The daily fuel price file reaches every branch before the agreed deadline. It still contains last week’s prices because the source stopped reflecting market changes. Which dimension most directly describes how up to date those values are?", 3, [
      ["Uniqueness","There is no evidence of repeated prices for the same observation."],
      ["Validity","An old price may still satisfy the permitted range and format."],
      ["Completeness","Every expected price can be present and still be stale."],
      ["Currency","The file arrives on time, yet its contents no longer represent the current market. Currency concerns whether values remain current as the underlying facts change."],
      ["Timeliness","The delivery met its agreed availability deadline."]
    ], "A contact list delivered each morning can still contain former employees if departures were never reflected in the source.");

  item("MD-025", 2, "scenario", [431,454],
    "A clinic expects one row per patient. Its file contains 1,000 rows representing 970 distinct patients. The clinic defines its duplicate rate as excess rows divided by total rows. What is the rate?", 4, [
      ["0.3%","Thirty divided by 1,000 is 0.03, which must be multiplied by 100 for a percentage."],
      ["3.09%","This divides 30 by the number of people instead of the number of rows."],
      ["6%","This assumes every duplicate occurs in exactly one pair and counts both members."],
      ["97%","This is the ratio of distinct patients to rows."],
      ["3%","Keeping one row for each of 970 people leaves 30 excess rows. Dividing by 1,000 gives 3%."]
    ], "A file of 250 permits representing 245 unique permits has five excess rows and a 2% excess-row rate.");

  item("MD-026", 2, "scenario", [438,458],
    "A warehouse started showing negative cargo weights after a software release. Signed source documents and source tables agree on positive weights. At which point should the analyst first compare values to isolate the error?", 1, [
      ["Between the current warehouse and its backup","A backup can date the symptom without identifying the transformation responsible."],
      ["Across the input and output of the changed load step","The last confirmed good values are upstream. Compare the same shipment immediately before and after the change to narrow the fault."],
      ["Between source codes and the list of permitted cargo types","A valid cargo type says little about the sign of a numeric measure."],
      ["Between two copies of the signed source document","The source evidence has already been reconciled."],
      ["Across all monthly management reports","Reports can show the extent of impact but may repeat the same transformed value."]
    ], "If leading zeros disappear during an import, follow a known account from the input file through each conversion until the value changes.");

  item("MD-027", 2, "scenario", [456,442],
    "An analyst profiles a field called EndDate. It is empty in 68% of records, almost entirely for active contracts. Which conclusion is justified at this stage?", 3, [
      ["The empty entries should receive a distant future date","Inserting a default changes meaning before the convention is agreed."],
      ["The field fails a mandatory completeness rule","A mandatory rule has yet to be confirmed."],
      ["The source has an accuracy score of 32%","Presence alone gives no evidence that a date matches reality."],
      ["Confirm the apparent rule with a steward","Profiling reveals an association between status and missing dates. A steward can establish whether an open contract should have an end date."],
      ["The field is optional for all contracts","The observed pattern suggests that the requirement may depend on status."]
    ], "Missing delivery dates may be expected on open orders. Compare completed orders separately before declaring a defect.");

  item("MD-028", 2, "scenario", [440,"458a"],
    "A migration team can infer missing birth dates from approximate ages. A downstream benefit rule depends on exact birthdays. What is the safest treatment of the unknown dates?", 2, [
      ["Replace all missing dates with the migration date","The migration event has no relationship to the birth date."],
      ["Use the midpoint of the estimated birth year","A neutral-looking estimate still supplies false precision."],
      ["Leave exact dates unknown until they can be verified","A plausible estimate can shift a decision across an eligibility boundary. Preserve what is known and establish an appropriate verification route."],
      ["Use the first day of the estimated birth year","This gives everyone the earliest birthday and can grant benefits prematurely."],
      ["Use the most frequent birth date in the same age group","A group statistic cannot establish an individual birthday."]
    ], "A survey may estimate an average age for planning while a licensing decision still requires a verified date of birth.");

  item("MD-029", 2, "scenario", [449,446],
    "A payment team agrees to deliver reconciled totals by 07.00 on working days. The receiving team wants a predictable response if a delivery is late. What should the teams add to their data quality service agreement?", 0, [
      ["An escalation trigger, owner and response time","The delivery target already exists. A response commitment specifies who acts, under which condition and by when."],
      ["A diagram of the scheduled processing activities","Process documentation can support diagnosis without assigning responsibility for a breach."],
      ["A definition of the reporting calendar","The prompt already specifies working days and asks about the response."],
      ["A monthly count of successful file deliveries","The count reports performance after the event."],
      ["A threshold for duplicate payment records","This measures a different quality concern."]
    ], "A lab feed due at noon can trigger an alert to the duty analyst at 12.05 and an escalation to the service owner at 12.20.");

  item("MD-030", 2, "scenario", [454,446],
    "A district’s invalid-record rate fell from 5% of 2,000 records to 4% of 3,000. Managers say the team now has fewer records to repair. What do the figures show?", 1, [
      ["The repair count fell by one fifth","The rate fell by one fifth relative to its starting value. The counts use different populations."],
      ["The error rate fell while the repair count rose by 20","The first period had 100 invalid records and the second had 120. A smaller percentage can coincide with a larger workload."],
      ["The error rate fell and the repair count was unchanged","The larger denominator more than offsets the lower rate."],
      ["The error rate fell and the repair count fell by 20","This reverses the change in the absolute number of failures."],
      ["The error rate rose by one percentage point","The rate moved from 5% down to 4%."]
    ], "A call centre with 2% of 10,000 calls unresolved has more follow-up work than one with 3% of 5,000 calls unresolved.");

  item("MD-031", 2, "scenario", [437,457],
    "A registration form requires a telephone number even when applicants have no phone. Staff routinely enter 9999999, a permitted seven-digit string. Which change best prevents the defect at its source?", 1, [
      ["Monitor branches with high counts of repeated numbers","Monitoring detects the symptom without correcting the requirement."],
      ["Make validation depend on whether a phone is available","The current rule forces invented numbers. Represent the legitimate exception and require a valid number only where one exists."],
      ["Replace 9999999 with blanks after every load","This corrects one pattern downstream while the cause remains."],
      ["Increase the minimum number of digits to eight","A different length rule cannot create a phone number."],
      ["Add the known dummy value to a rejection list","Staff still need a way to record a real absence and may invent another value."]
    ], "If an applicant legitimately has no middle name, the form should allow that state without requiring staff to type a placeholder.");

  item("MD-032", 2, "scenario", [432,430],
    "A field officer verifies a set of coordinates at an inspection site. The stored coordinates match the permitted format and are identical in two systems, yet point to a different village. Which claim is NOT supported?", 0, [
      ["The coordinates accurately locate the site","The field observation contradicts this claim. Agreement between systems and valid formatting cannot establish that the location is correct."],
      ["The coordinate fields contain values","A location can be present and still be wrong."],
      ["The coordinates pass the stated format test","The question states that the format is permitted."],
      ["The two systems agree on the stored coordinates","The values are explicitly identical."],
      ["The field observation provides evidence for a correction","The officer’s verified observation supplies independent evidence."]
    ], "Two systems can agree on the same misspelled surname. An identity document can show that both copies need correction.");

  item("MD-033", 2, "concept", [452,"452a"],
    "Which data quality technique adds information from a separate source to extend what is known about an existing record?", 2, [
      ["Deduplication","This identifies or resolves multiple representations of an entity."],
      ["Standardisation","This brings existing values into a consistent form."],
      ["Enrichment","Enrichment supplements existing data with additional facts. The new facts need a reliable source and a sound link to the original record."],
      ["Profiling","This discovers patterns and distributions in the data."],
      ["Parsing","This separates a combined value into components."]
    ], "A retailer uses a verified postcode directory to add a sales district to each customer address.");

  item("MD-034", 3, "scenario", [417,418],
    "A report specification says tax is applied after the discount. The deployed calculation applies tax before the discount. An auditor needs the lineage of the actual result. Which evidence is most relevant?", 3, [
      ["The target table’s column descriptions","A target description may omit the sequence of operations."],
      ["The current glossary definition of taxable value","The definition describes meaning without proving how this run calculated the figure."],
      ["The most recently approved calculation specification","This establishes intended behaviour and may differ from the executed version."],
      ["The code deployed for the relevant report run","As-implemented lineage follows executable logic. The difference from the approved design should be recorded and investigated separately."],
      ["The original design workshop minutes","These capture intent before implementation."]
    ], "A specification calls for rounding after aggregation. Reviewing the code used for the report reveals that each row was rounded first.");

  item("MD-035", 3, "scenario", [419,285],
    "A port plans to widen VesselID from eight to twelve characters. The change is valid in the source. Which metadata query should precede approval to identify breakage outside the port?", 3, [
      ["Count the distinct identifiers currently in use","A count cannot establish whether consumers permit twelve characters."],
      ["Review the origin of the current eight-character values","Tracing backwards explains the source of the existing values."],
      ["Identify the teams that requested the new format","The requesters may be only a subset of the downstream users."],
      ["Trace the field to dependent interfaces and columns","Impact analysis follows the proposed change forward. A wider identifier may be truncated or rejected by a downstream consumer."],
      ["Trace the ownership history of the source table","Ownership can identify contacts but cannot reveal every affected field."]
    ], "Before changing a district code, find every report, file layout and lookup that assumes its current length.");

  item("MD-036", 3, "scenario", [401,"400a"],
    "A customer extract in the catalogue has a daily schedule. On Monday a manager asks whether Sunday’s run actually finished and how many records were rejected. Which metadata is needed?", 4, [
      ["Technical metadata from the target schema","Column types and constraints describe structure."],
      ["Reference metadata from the status code list","A code list explains what a status means, but cannot identify the recorded status of a particular run."],
      ["Business metadata from the glossary","Definitions explain the data being processed."],
      ["Design metadata from the mapping document","A mapping can describe expected treatment of failures."],
      ["Operational metadata from the execution log","A schedule expresses intention. Completion time, status and exception counts describe an actual execution."]
    ], "A train timetable gives a planned departure. The recorded departure time and the count of cancellations describe actual operations.");

  item("MD-037", 3, "scenario", [410,409],
    "An enterprise catalogue stores approved definitions centrally. For column statistics it queries the source platforms on demand and keeps no local copies. Which metadata architecture best describes this arrangement?", 4, [
      ["Centralised metadata architecture","Column statistics stay in the source platforms."],
      ["Distributed metadata architecture","The approved definitions reside in the central store."],
      ["Bidirectional metadata architecture","Reading a remote statistic does not establish a write-back path."],
      ["Full replication on a schedule","On-demand queries differ from regularly copying every item."],
      ["Hybrid metadata architecture","The catalogue combines centrally stored content with live retrieval from distributed sources. Both access patterns are explicit."]
    ], "An enterprise search tool can hold local descriptions of datasets and fetch their current size directly from each database.");

  item("MD-038", 3, "scenario", [413,415],
    "A repository can list reports and fields but cannot answer which business rule transforms a field for a particular report. The repository design has no object for rules or links to them. What should change FIRST?", 3, [
      ["Add rule names as unstructured report notes","Free text may help a reader but leaves the relationship unavailable for reliable queries."],
      ["Create a new retention period for report versions","Retaining versions does not connect fields to transformation rules."],
      ["Increase the frequency of schema harvesting","More frequent scans cannot populate a relationship that has no representation."],
      ["Extend the metamodel to link rules to reports and fields","A metamodel defines the kinds of metadata and links a repository can represent. Add the missing structure before collecting the missing facts."],
      ["Assign a second reviewer to each glossary term","Reviewing existing terms will not create a transformation object."]
    ], "To answer who owns each dataset, a catalogue needs a representation of owners and a link between each owner and the assets they manage.");

  item("MD-039", 3, "scenario", [415,422],
    "A merger brings two catalogues together. Both use the local identifier 356 for unrelated tables. How should the team retain a reliable identity for each imported asset?", 1, [
      ["Use the display name as the enterprise identifier","Names can change or repeat across systems."],
      ["Qualify each local identifier with its source catalogue","The local ID is unique only within its original scope. Adding source identity preserves that scope and supports repeatable imports."],
      ["Assign new sequential IDs on each import without a crosswalk","This breaks continuity when the same asset is harvested again."],
      ["Merge entries that share a numeric identifier","The identifier collision would falsely combine distinct assets."],
      ["Keep the entry with the newer modification time","The two entries describe separate assets and both are needed."]
    ], "A field called ID in the patient table and a field called ID in the invoice table require the system and table context to distinguish them.");

  item("MD-040", 3, "scenario", [406,412],
    "Analysts can find individual field definitions but cannot discover which datasets cover coastal shipping, who owns them or how to request access. Which capability best addresses this gap?", 2, [
      ["A physical dictionary of column formats and defaults","Field details are already available and operate at a different level."],
      ["A dashboard of recent jobs and rejection counts","Execution metrics do not provide a subject-based discovery route."],
      ["An asset catalogue with subject search and access details","Discovery begins at the dataset level here. Searchable subjects, owners and request instructions help users locate and obtain suitable data."],
      ["A registry of message formats and protocol versions","An interface registry covers only part of the asset landscape."],
      ["A repository of approved business terms and synonyms","A glossary helps interpretation but may have no asset inventory."]
    ], "A researcher searching for rainfall data benefits from a dataset inventory showing geographic coverage, update dates and the responsible agency.");

  item("MD-041", 3, "scenario", ["410a",415],
    "A steward changes an approved term in a central repository. The new term is sent to a modelling tool. Changes approved in that tool also return to the repository. What design issue now needs explicit rules?", 1, [
      ["How many database rows use that term as a value","Use counts cannot decide which competing definition is authoritative."],
      ["How conflicting edits to the same term are resolved","Both systems can update the same description. Ownership, version checks and conflict handling keep synchronised changes from silently overwriting each other."],
      ["Which summary page ranks highest in catalogue search","Search order is separate from synchronisation."],
      ["Whether the two tools use identical display labels","Labels can match while the definitions conflict."],
      ["Which user guide explains the editing process","Documentation can describe editing but does not decide which edit takes precedence."]
    ], "If two directories allow corrections to the same owner name, they need a rule for concurrent changes and a way to detect a stale update.");

  item("MD-042", 3, "scenario", [399,421],
    "A team reports that 98% of catalogue entries have an owner recorded. After a restructure many names refer to former staff. Which additional check best tests the weakness?", 3, [
      ["Compare the catalogue’s asset count with last quarter","Coverage of assets says little about the accuracy of ownership."],
      ["Check whether all owner names use the corporate format","A former employee’s name can still be formatted correctly."],
      ["Count the number of distinct owner names per domain","An aggregate count cannot confirm individual responsibilities."],
      ["Check each assignment with the unit now responsible","A populated field proves presence only. The current unit can confirm whether responsibility was transferred and to whom."],
      ["Count the entries containing a non-empty owner field","This repeats the original completeness test."]
    ], "A directory may contain a valid email address for every steward. Checking the roster can reveal that some people have changed roles.");

  item("MD-043", 3, "scenario", [418,417],
    "A diagram shows a feed from Payroll to Finance and another from Finance to a dashboard. An analyst must explain exactly how overtime hours become overtime cost. What is missing?", 4, [
      ["A list of permitted pay grades and descriptions","The list may explain one input but leaves the transformation incomplete."],
      ["An inventory of all applications operated by Finance","A broader application inventory still omits the derivation."],
      ["A process diagram showing approval of overtime requests","Approval explains authorisation rather than how the cost is calculated."],
      ["A schedule showing when both feeds normally run","Timing alone cannot reconstruct the formula."],
      ["Field-level lineage with the rate and calculation steps","System-level connections establish a route. Explaining the calculation requires input elements, transformations and the output measure."]
    ], "A map showing sales flowing to a dashboard cannot explain margin until the analyst traces revenue, costs and the subtraction rule.");

  item("MD-044", 3, "concept", [400,405],
    "Which item is primarily business metadata?", 3, [
      ["The physical index used by the account table","An index describes a database implementation."],
      ["The number of rows rejected during loading","This describes the outcome of a process."],
      ["The timestamp of the last successful refresh","A recorded run time is operational metadata."],
      ["The agreed business definition of a dormant account","A definition explains what a term means in the organisation. It can be shared across several implementations."],
      ["The numeric precision of the balance column","Precision is a technical property."]
    ], "An agreed definition of an active pupil is business metadata. The field length used to store the status is technical metadata.");

  item("MD-045", 4, "scenario", ["338a",334],
    "A bank maintains a list of permitted currency codes, a daily table of exchange rates and a file of completed transfers. Which asset is computational reference data?", 4, [
      ["The definitions of the exchange rate fields","These describe the data used for the calculation."],
      ["The completed transfer amounts","The amounts record the outcomes of business events."],
      ["The permitted currency codes","These classify values but supply no conversion factors."],
      ["The customer profiles linked to transfers","These describe business entities."],
      ["The exchange rates for each business day","The rates are maintained inputs to a calculation. Their effective dates determine which rate applies to a transaction."]
    ], "A payroll calculation can use a dated table of contribution rates. Each employee’s actual deduction is a transaction result.");

  item("MD-046", 4, "scenario", ["339a",350],
    "A university registrar creates and corrects student identities. A central hub distributes trusted copies to the library and accommodation services. In DMBOK terms, which role does the hub play for those consumers?", 4, [
      ["Transaction hub for student maintenance","The question places authoring with the registrar, outside this hub."],
      ["System of record for student identities","That responsibility remains with the registrar."],
      ["Metadata registry for student definitions","The hub distributes actual identities, not descriptions of fields."],
      ["Reference data code list","Student identities are master entities rather than a set of permitted codes."],
      ["System of reference for student data","The hub is the approved place for consumers to obtain student data. The registrar retains authority to originate and correct the identities."]
    ], "An HR platform can maintain employee records while a trusted directory publishes the approved details other departments need.");

  item("MD-047", 4, "scenario", [345,343],
    "Two clinics want a shared patient index. Each must preserve its own medical record unchanged. The index should allow staff to discover that two local identifiers refer to the same person. Which reconciliation workflow fits?", 0, [
      ["Match-link reconciliation","The goal is to maintain an association between source records without combining their contents. The cross-reference enables discovery."],
      ["Match-merge reconciliation","Merging builds a unified record from matched content."],
      ["Direct source replacement","Replacement would alter a local record."],
      ["Duplicate detection without retaining links","A one-time list of possible duplicates cannot support ongoing lookup."],
      ["Attribute-level survivorship","Selecting a winning value is useful when consolidating competing attributes."]
    ], "A library network can link memberships across branches while each branch keeps its original borrower record.");

  item("MD-048", 4, "scenario", [344,345],
    "An insurer automatically merges pairs scoring at least 0.85. A review finds many unrelated family members just above that threshold. What is the most defensible immediate adjustment while the rules are reassessed?", 3, [
      ["Apply survivorship before confirming identity","Selecting attribute values cannot establish that the records describe one person."],
      ["Reject all candidate pairs with different first names","A blanket rejection can miss real matches involving aliases or spelling differences."],
      ["Give shared household addresses greater weight","Relatives can share an address while remaining distinct people."],
      ["Refer borderline matches for manual review","The evidence shows false positives near the boundary. A review band limits harmful automatic merges while collecting evidence to recalibrate the rule."],
      ["Lower the automatic merge threshold","This admits more uncertain pairs into automatic merging."]
    ], "A passport register can automatically accept high-confidence matches and send ambiguous name and birth-date combinations to a steward.");

  item("MD-049", 4, "scenario", [345,353],
    "A help desk discovers that a mistaken merge combined two suppliers three months ago. Both suppliers have received updates since then. What information is most important for a controlled reversal?", 2, [
      ["A pre-merge database snapshot on its own","The snapshot excludes the following three months of updates."],
      ["A copy of the current merged supplier profile","The current profile may have lost the contribution of each source."],
      ["The match history and sources of later changes","An unmerge needs the original identities and evidence of which later changes belong to which supplier. A steward may have to resolve ambiguous updates."],
      ["The approved format of the enterprise supplier ID","The format does not identify which supplier contributed a value."],
      ["The model’s latest overall matching precision","An aggregate score cannot reconstruct this pair."]
    ], "When two customer accounts are split again, their address changes must be traced to the correct original accounts.");

  item("MD-050", 4, "scenario", [336,354],
    "An agency has a controlled classification in which each road segment rolls up to one route, and every route rolls up to one corridor. Which feature of the reference data supports calculating totals at all three levels?", 0, [
      ["Links from each entry to its parent category","The reporting requirement depends on a managed hierarchy. Each lower-level entry has a defined path to its broader category."],
      ["Aliases for retired route names","Aliases preserve alternate wording for a concept."],
      ["A list of valid segment codes with no relationships","A flat list can validate membership but cannot determine a roll-up."],
      ["Display labels in the two official languages","Translations help users recognise the same entry."],
      ["A crosswalk between two independent code systems","A crosswalk relates separate schemes without necessarily defining levels within one scheme."]
    ], "Product classes can roll up through departments to divisions if the classification retains the parent of every class.");

  item("MD-051", 4, "scenario", [335,356],
    "A transport agency maps several local incident types to one national category. A national report is later sent back with only the national code. What can be recovered from this code without additional evidence?", 2, [
      ["The frequency of each underlying local type","A combined count cannot establish how it was divided."],
      ["The original local type for each incident","More than one local type produced the same national code."],
      ["The local types that could map to that category","A many-to-one crosswalk loses detail in the forward direction. The reverse mapping can identify candidates but cannot decide which one occurred."],
      ["The local type that was assigned most recently","The national code contains no assignment history."],
      ["The exact sequence of local coding changes","A classification value alone cannot reconstruct past events."]
    ], "If three job titles share one reporting occupation, the occupation code can narrow the list of titles but cannot recover a worker’s original title.");

  item("MD-052", 4, "scenario", [356,357],
    "A standards body announces replacement codes effective in six weeks. Several partners can accept the new codes only after a quarterly release. What should the reference data steward do FIRST?", 0, [
      ["Identify affected consumers and agree a transition plan","A code change affects producers, validation rules and consumers. Identify dependencies and organise an approved transition before changing production data."],
      ["Freeze all reference changes until the slowest release","This may miss the effective date and block unrelated changes."],
      ["Publish the new codes as immediately active","Early activation could conflict with official dates and existing consumers."],
      ["Retire the existing values from the historical store","Removing previous values would break interpretation of older records."],
      ["Let each partner choose a temporary replacement code","Independent substitutes introduce incompatible meanings."]
    ], "When airport codes change, booking systems may need dated mappings and an agreed period for interpreting messages already in transit.");

  item("MD-053", 4, "scenario", [344,359],
    "A matching service proposes 80 links. Stewards confirm that 60 are genuine. A separate review identifies 100 genuine links in the test population. What is the precision of the service?", 1, [
      ["25%","This is the fraction of proposed links that were incorrect."],
      ["75%","Use confirmed matches divided by all proposed matches. The calculation is 60 divided by 80. This is precision."],
      ["80%","This divides the proposed count by the genuine count without removing false matches."],
      ["40%","This is the share of genuine links that the service missed."],
      ["60%","This divides confirmed matches by all genuine links and measures recall."]
    ], "If ten pairs are proposed and eight are genuine, precision is 80% even if other genuine pairs remain undiscovered.");

  item("MD-054", 4, "concept", [332,338],
    "Which characteristic is most useful in distinguishing master data from transaction data?", 1, [
      ["It changes less than once per reporting period","Update frequency varies and cannot establish the kind of fact being recorded."],
      ["It describes the parties or things involved in events","Master data represents entities such as products or customers. Transaction data records what happened involving those entities."],
      ["It is stored in more than one application","Either type of data can be distributed."],
      ["It is subject to retention requirements","Both entities and events can have retention obligations."],
      ["It carries a unique identifier","A sale or a payment can also have a unique identifier."]
    ], "A supplier is an entity. An invoice from that supplier records a business event.");

  item("MD-055", 5, "scenario", [368,"138b"],
    "A retailer plans separate sales, returns and inventory marts. The architect wants one view showing which dimensions each process will share before the marts are built. Which deliverable best meets that need?", 1, [
      ["A schedule of dependent warehouse jobs","A job schedule expresses execution order."],
      ["A bus matrix covering all three marts","A bus matrix places business processes against candidate shared dimensions. The intersections make reuse and conformance visible across projects."],
      ["A dictionary of calculated measures","Measures alone do not show where shared dimensions participate."],
      ["A logical model of the sales application","That model covers one application and may omit the other processes."],
      ["A source-to-target field mapping","A mapping describes how individual fields are populated."]
    ], "A matrix with admissions, appointments and discharges as rows and patient, date and facility as columns shows which dimensions to coordinate.");

  item("MD-056", 5, "scenario", ["138a",137],
    "A hospital stores one row per admission and another table stores one row per procedure. An admission with three procedures has a charge of 900 in the admission table. A direct join reports 2,700. Which design preserves the correct admission total and procedure count?", 0, [
      ["Count procedures per admission, then join the counts","Reduce the many procedure rows to one count for each admission. Joining two sets at admission grain then preserves the charge once."],
      ["Keep the highest charge for each procedure code","This aggregates by the wrong business event."],
      ["Sum only distinct charge amounts across all admissions","Two different admissions may legitimately have the same charge."],
      ["Divide the overall charge by the mean procedure count","Admissions can have different charges and unequal procedure counts."],
      ["Count distinct procedure codes instead of procedure rows","Changing the count leaves the repeated admission charge in place."]
    ], "An order with five lines repeats its freight charge five times after a direct join. First summarise the lines at order level.");

  item("MD-057", 5, "scenario", [138,372],
    "A sales team needs to see the current and immediately preceding territory side by side on one customer dimension row. Earlier changes may be discarded. Which approach fits these constraints most directly?", 4, [
      ["A daily snapshot of sales by territory","Snapshots of sales do not directly pair customer territory attributes."],
      ["Type 2 dimension change","Versioned rows preserve history but depart from the specified single-row design."],
      ["Type 1 dimension change","Overwriting the current territory loses the previous value."],
      ["A separate fact table of territory totals","Territory totals omit individual customer history."],
      ["Type 3 dimension change","A separate previous-territory attribute preserves the limited history requested on the same row."]
    ], "A branch table stores CurrentManager and PreviousManager because staff need only the last handover.");

  item("MD-058", 5, "scenario", [139,"138b"],
    "Sales and returns marts use the same product and date dimensions. Sales measures units in cartons of 12. Returns measures individual items. What else is needed before subtracting the two quantities?", 3, [
      ["Join the two marts on product and day","A join can place the figures side by side while leaving their units incompatible."],
      ["Replace both date keys with the calendar date","A date representation cannot convert cartons to items."],
      ["Calculate returns separately for each product category","Grouping by category retains the incompatible quantities."],
      ["Conform the measures to the same unit and scope","Shared dimensions align the context. The facts must also represent compatible units and populations before arithmetic is meaningful."],
      ["Use a single shared product surrogate key","Shared product identity is already present and the units still differ."]
    ], "A regional report must convert kilograms and tonnes to a common measure before calculating total freight.");

  item("MD-059", 5, "scenario", [138,372],
    "A customer moved from Region A to Region B on 1 July. The warehouse retains dated dimension versions. A June sale arrives in the August load. Which version should the fact reference to report region at sale?", 3, [
      ["The first version ever assigned to this customer","The earliest version may predate another change before June."],
      ["The version with the highest surrogate key","Key order does not establish which business period applies."],
      ["The version active during the August load","This assigns the sale to the customer’s later region."],
      ["The version effective on the June sale date","A late arrival changes when the warehouse receives the fact. It does not change when the sale occurred."],
      ["The current version at the time the report is run","Report-time lookup would reclassify historical sales as the customer moves."]
    ], "A late March invoice should use the contract terms effective in March even if it enters the system in May.");

  item("MD-060", 5, "scenario", [366,383],
    "A service desk needs a single current view of outstanding orders, payments and deliveries from three applications. It can tolerate a five-minute delay, needs a physical integrated store and has no history requirement. Which component best fits?", 2, [
      ["A raw staging area for the nightly load","Raw overnight extracts are neither suitably current nor prepared for this use."],
      ["A historical enterprise warehouse","The central requirement is integrated current operations rather than long-term history."],
      ["An integrated operational data store","An operational data store combines current operational facts across sources for near-term decisions. The request explicitly calls for a stored view."],
      ["A customer master registry","Entity links alone do not provide live order and delivery status."],
      ["A virtual federation layer","A virtual query across sources does not itself supply the requested physical store."]
    ], "A duty manager viewing current bed occupancy across wards needs an operational picture, while a study of five-year occupancy trends needs history.");

  item("MD-061", 5, "scenario", ["372a",264],
    "A warehouse extracts rows whose modification time is later than its last successful run. It regularly misses source rows that have been physically deleted. What information would most directly close this gap?", 0, [
      ["A change stream identifying deleted keys","Deleted rows cannot be selected by querying their current timestamps. The target needs evidence of which keys disappeared."],
      ["A second copy of the latest incremental file","Copying an incomplete extract preserves the omission."],
      ["An index on the row modification time","An index speeds discovery of rows that still exist."],
      ["A timestamp on each warehouse insertion","This shows when a row arrived, not whether the source later removed it."],
      ["A longer overlap between successive extracts","An absent row remains absent over the longer period."]
    ], "An inventory service can publish product retirement events so downstream stores know which former records to mark inactive.");

  item("MD-062", 5, "scenario", [386,389],
    "Analysts in six teams need freedom to create their own dashboards. Their board reports must use the approved calculation for net margin. Which arrangement best balances these objectives?", 3, [
      ["Require central development of every new chart","This unnecessarily removes local flexibility."],
      ["Let teams copy and modify the margin formula locally","Independent edits can cause the six figures to diverge."],
      ["Use one reporting tool with separate team calculation libraries","Common software alone does not enforce a common calculation."],
      ["Let teams build views on governed measures","A shared calculation controls meaning while users retain freedom over presentation and exploration."],
      ["Approve dashboard colours and layout before publication","Presentation standards leave the calculation uncontrolled."]
    ], "Branches can choose their own charts while all using the same centrally defined overdue loan measure.");

  item("MD-063", 5, "scenario", [384,138],
    "An operations director starts with annual passenger totals, expands a year into quarters and then expands a quarter into months. The measure and the selected routes stay unchanged. Which analytical operation is this?", 1, [
      ["Drill-through to transaction detail","Monthly totals are still aggregates. No individual passenger transactions were opened."],
      ["Drill-down","The director moves to finer detail within the time hierarchy while retaining the same measure and routes."],
      ["Roll-up","A roll-up moves towards a coarser summary."],
      ["Pivot","A pivot changes the orientation of the view."],
      ["Slice","A slice fixes a particular dimension value to restrict the view."]
    ], "Expanding a country total to provinces and then districts is a drill-down through a geographic hierarchy.");

  item("MD-064", 5, "concept", ["365a",364],
    "In the classic description of a data warehouse, what does time-variant mean?", 4, [
      ["The refresh runs at irregular intervals","Refresh frequency is an operational scheduling choice."],
      ["Each report changes its definition every period","Changing definitions can actually prevent comparisons over time."],
      ["All dimension changes overwrite previous values","Overwriting may discard information needed for historical views."],
      ["Query response times depend on user demand","Runtime performance is separate from the temporal meaning of data."],
      ["The warehouse retains facts in their time context","Time context allows users to compare business states across periods and determine when values applied."]
    ], "Retaining an account balance for each month-end lets an analyst compare the same account over successive periods.");

  item("MD-065", 6, "scenario", [113,112],
    "A transport programme has three planned services. Inspections need registered vehicles. Licensing needs completed inspections. The vehicle register has no dependency on either service. Which rollout sequence minimises temporary data feeds?", 1, [
      ["Register, licensing, inspections","Licensing would still lack inspection results at launch."],
      ["Register, inspections, licensing","Supply the prerequisite data first. Each following capability can then use an established source instead of a temporary replacement."],
      ["Licensing, register, inspections","Beginning with licensing requires an interim inspection feed."],
      ["Inspections, register, licensing","Inspections would need an interim vehicle source."],
      ["Licensing, inspections, register","The first two services would lack their planned inputs."]
    ], "An appointment service that needs verified patient IDs can follow the patient register and precede attendance reporting.");

  item("MD-066", 6, "scenario", [109,"110a"],
    "An architect has a list of 40 processes and 12 data entities. She needs to expose entities updated independently by several processes and entities that nobody creates. What is the most efficient first view?", 0, [
      ["A matrix of processes and entity-level actions","A create, read, update and delete matrix lets the architect scan each entity for missing creators or competing writers."],
      ["A catalogue of data types grouped by application","Column formats cannot establish responsibility for updates."],
      ["A matrix of application and database locations","Location shows where data resides but omits who creates or changes it."],
      ["A calendar of batch jobs by business function","Execution times alone omit the operations performed on each entity."],
      ["A conceptual diagram of relationships between entities","Entity relationships may say nothing about which processes write data."]
    ], "In a matrix, two update marks in the Supplier column prompt a check of authority. An empty create column suggests an undocumented source.");

  item("MD-067", 6, "scenario", [103,115],
    "A port is replacing its booking system. Architects have already mapped business services and application interfaces and specified computing capacity. Which remaining deliverable belongs most directly to data architecture?", 2, [
      ["The target sequence of berth allocation activities","This describes the business process."],
      ["The technical protocol used by each application endpoint","Endpoint implementation is primarily an application integration detail."],
      ["The sources and flows of vessel and voyage data","Data architecture addresses what information is needed, where it originates and how it moves across the enterprise."],
      ["The sizing of the disaster recovery servers","Server capacity is a technology infrastructure concern."],
      ["The staffing model for the new booking counter","Staff deployment belongs to operational organisation design."]
    ], "A permit service needs a map of the agencies responsible for person, vehicle and inspection data before it chooses its technology.");

  item("MD-068", 6, "scenario", [106,108],
    "A university has separate conceptual models for admissions, enrolment and alumni. It needs to reconcile how Person, Programme and Award are related across the institution without committing to a platform. Which artefact should be developed?", 0, [
      ["A university-wide conceptual data model","This consolidates a shared view of core entities and relationships across subject areas, above individual systems and database products."],
      ["A physical model of the enrolment database","One implementation cannot represent the required enterprise scope by itself."],
      ["An inventory of application owners","A list of owners cannot capture relationships between core entities."],
      ["A source-to-target admissions mapping","A particular interface has a narrower objective."],
      ["A dimensional model of alumni donations","The requested view spans more than one analytical process."]
    ], "A health network reconciles the concepts of patient, practitioner and encounter across clinics before designing individual systems.");

  item("MD-069", 6, "scenario", [114,112],
    "A business unit must launch a new permit service before the shared address service is ready. The enterprise roadmap requires that shared service next year. Which proposal best limits long-term divergence while meeting the deadline?", 3, [
      ["Develop a permanent local address master for the unit","A second permanent authority conflicts with the target architecture."],
      ["Copy the draft shared schema and maintain it as a separate standard","A separate standard can diverge even when its first version looks identical."],
      ["Delay the permit launch until the shared service opens","This preserves alignment but misses the stated launch requirement."],
      ["Approve a temporary adapter with a funded migration milestone","An explicit transition design meets the immediate need and defines when the interim solution will give way to the target."],
      ["Keep the local design and revisit it at the next budget review","An unspecified future review leaves the transition uncommitted."]
    ], "A temporary exchange file can have a named retirement date, owner and budget for switching to an approved service.");

  item("MD-070", 6, "concept", [120,114],
    "Which measure gives the strongest evidence that projects have adopted enterprise data architecture standards?", 1, [
      ["Mean time taken to resolve architecture exceptions","Review speed measures the efficiency of the exception process. It says little about how many delivered designs comply."],
      ["Share of delivered designs meeting the standards","This measures actual conformance in completed work. Using a proportion lets you compare periods with different numbers of projects."],
      ["Share of architects trained on the current standards","Training measures preparation. Adoption depends on what the projects deliver."],
      ["Number of projects attending an architecture review","A team can attend a review and deliver a design that departs from the standards."],
      ["Number of templates in the architecture repository","Templates make standards available. A team can deliver a project without applying them."]
    ], "Last year 18 of 20 projects complied. This year 24 of 30 did. The number rose, but adoption fell from 90% to 80%.");

  item("MD-071", 7, "scenario", ["265a","264a"],
    "A ticketing application must receive a confirmed seat reservation from the booking service before it may issue a ticket. Which interaction most directly enforces that dependency at the point of sale?", 4, [
      ["A local read of the last replicated seating plan","A replica may be stale and a read does not reserve a seat."],
      ["An overnight batch of reservation requests","The decision arrives after the point of sale."],
      ["A broadcast event after ticket issue","The notification would occur too late to enforce the prerequisite."],
      ["A one-way message acknowledging queue receipt","Delivery to a queue cannot establish seat availability."],
      ["A synchronous reservation request with a response","The caller must wait for a definitive result before it proceeds. A request that returns the reservation decision directly fits that condition."]
    ], "A payment terminal waits for authorisation before printing a successful receipt. A separate receipt email can be sent asynchronously.");

  item("MD-072", 7, "scenario", [268,276],
    "A port publishes the arrival of a vessel. Customs, warehouse operators and billing each need a copy of the event. More consumers will join later and the port should not maintain their addresses. Which interaction model fits?", 2, [
      ["A batch upload to one selected consumer","This fails to distribute a copy to each subscriber."],
      ["A work queue with competing consumers","Competing consumers normally divide work so only one processes each queued item."],
      ["A shared topic with a subscription for each agency","The producer publishes an event to a topic. Interested consumers register for their own copies without changes to the producer."],
      ["A separate point-to-point call for each agency","This requires the producer to maintain each destination."],
      ["A synchronous lookup of each agency’s records","The direction and waiting behaviour do not match an arrival notification."]
    ], "When a product price changes, the website, checkout and analytics teams can subscribe to the same price-change topic.");

  item("MD-073", 7, "scenario", [271,"268a"],
    "An analyst needs a joined view across two live databases. Policy forbids persisting another copy of the underlying records. The source systems can handle the expected queries. Which approach best fits?", 3, [
      ["A historical warehouse populated through ELT","Loading the records into a warehouse breaches the stated constraint."],
      ["A replicated operational data store","Replication creates persistent copies at the destination."],
      ["A consolidated reporting mart","A mart typically persists an additional data set."],
      ["A virtual view over the live sources","A virtual layer can translate a query for each source and combine the results on demand without retaining a new integrated copy."],
      ["A regularly refreshed materialised view","The materialised result would be another stored copy."]
    ], "A university can display current enrolment and library status through one view while each system retains its own rows.");

  item("MD-074", 7, "scenario", [277,"263a"],
    "A field named Amount is positive for both refunds and sales in the source. The target requires refunds to be negative. Where should the integration team specify the conditional sign conversion so testers can verify it?", 2, [
      ["In the schedule for the source extraction","Timing does not determine the amount’s sign."],
      ["In the target’s field naming convention","A name may hint at intent but cannot define the conditional calculation."],
      ["In the mapping from source fields to target amount","The mapping needs both amount and event type as inputs. It should state the condition under which the sign changes."],
      ["In the target column’s numeric precision setting","Precision sets representable digits without interpreting transaction type."],
      ["In the list of allowable source transaction codes alone","The list identifies refunds but omits what to do with the amount."]
    ], "If distance is stored in metres and reported in kilometres, the mapping should specify the conversion and rounding rule.");

  item("MD-075", 7, "scenario", ["271a",265],
    "A fleet control centre must alert dispatch when a truck leaves a depot, its temperature rises and no cooling restart is received within ten minutes. Each signal comes from a different feed. Which capability recognises this pattern?", 3, [
      ["Change data capture","Capturing changes can supply events but does not itself infer the combined condition."],
      ["Simple event forwarding","Forwarding one event at a time cannot infer the missing restart."],
      ["A publish-and-subscribe channel","A channel can distribute each event but still needs a consumer to correlate them."],
      ["Complex event processing","The rule combines several events, their order and the absence of a later event within a time window. That requires correlation across streams."],
      ["A monthly aggregate of temperature readings","A monthly summary loses the required sequence and response time."]
    ], "An airport may combine a gate change, a delayed arrival and a short transfer window to flag a missed-connection risk.");

  item("MD-076", 7, "concept", [269,277],
    "Which integration capability coordinates the order of dependent jobs and determines which step runs after a failure?", 2, [
      ["Data federation","Federation lets users query multiple sources through a common view."],
      ["Message routing","Routing directs a message to a destination. Coordinating dependencies across the whole workflow is a broader responsibility."],
      ["Orchestration","Orchestration manages execution across several processes. A failed check can redirect the workflow or prevent a dependent job from starting."],
      ["Change data capture","This detects inserts, updates and deletions that other processes may need to handle."],
      ["Data mapping","Mapping specifies how each source value becomes a target value."]
    ], "The nightly process waits for both sales and returns files. If either fails validation, it alerts the operator and holds the ledger update.");

  item("MD-077", 8, "scenario", ["219b","219a"],
    "Call centre staff should see only the last four digits of an account number. Authorised investigators must see the full number through the same live system. The stored value must remain unchanged. Which control best fits?", 3, [
      ["A one-time masked copy for all staff","A separate copy fails the requirement for one live system."],
      ["Persistent masking of the production column","Replacing the original would remove what investigators need."],
      ["A single rule hiding the field from every role","Investigators need to see the complete value and staff need the last four digits."],
      ["Dynamic data masking by user privilege","Dynamic masking changes what a particular user sees at query time. The underlying number remains available to authorised investigators."],
      ["Encryption of the database files at rest","At-rest protection alone does not differentiate displays for signed-in users."]
    ], "A help desk can see part of an account identifier while an auditor sees the complete identifier from the same protected record.");

  item("MD-078", 8, "scenario", [229,250],
    "An employee transfers from payroll to purchasing. Their new role was approved, but effective access still includes payroll through an older group membership. Which review most directly detects this?", 1, [
      ["Compare the number of staff in the two departments","Headcounts cannot reveal inherited access for an individual."],
      ["Compare effective access across groups with current duties","Effective entitlements include inherited and direct access. A current-duty review can identify privileges remaining from a previous job."],
      ["Verify that the new purchasing role received approval","The new role may be correct while the old one remains active."],
      ["Confirm that the payroll database has been classified","Classification describes sensitivity rather than the employee’s actual rights."],
      ["Review failed authentication attempts since the transfer","A user can sign in successfully and still have excessive permissions."]
    ], "A manager leaving a project may still read its files through a nested group even after the direct permission is removed.");

  item("MD-079", 8, "scenario", [242,248],
    "A catalogue classifies individual fields as public. A proposed extract combines them in a way that exposes a confidential commercial relationship. How should the security team assess the extract?", 4, [
      ["Base classification on the format used for transmission","Changing from a spreadsheet to a text file would leave the relationship visible."],
      ["Inherit the classification of the primary source","A primary source label can miss facts revealed by joining other sources."],
      ["Use the classification assigned to the intended recipient","A recipient’s clearance may guide access decisions but cannot determine the sensitivity of the information itself."],
      ["Retain the public classification of each source","This ignores what the new association reveals."],
      ["Assess the risk of disclosure from the combined fields","Sensitivity can emerge from a combination of otherwise public facts. The output needs a handling decision based on what a recipient can infer."]
    ], "Public facility names and public dates can become sensitive when a joined schedule reveals an unannounced closure.");

  item("MD-080", 8, "scenario", [217,243],
    "A contractor signs in successfully. The application then checks a permissions table and refuses to display employee salaries. Which process made the decision to refuse the request?", 2, [
      ["Auditing","Auditing can record or examine the denial afterwards."],
      ["Identity provisioning","Provisioning establishes accounts and assignments before use."],
      ["Authorisation","The identity check has succeeded. The next decision is whether that identity has permission to perform the requested action."],
      ["Data classification","Classification guides the policy but does not evaluate this particular request."],
      ["Authentication","Authentication verifies identity and has already succeeded."]
    ], "A valid staff badge proves the holder’s identity. The access rule for a restricted room determines whether the door opens.");

  item("MD-081", 8, "scenario", [245,243],
    "Sensitive exports are logged, but several events show only a shared supervisor account. What would best restore accountability for future exports?", 1, [
      ["Record the exported file size and classification","These describe the output rather than the person who requested it."],
      ["Require a named login and record it against each export","An audit trail needs a defensible link between an action and the responsible individual. The shared name breaks that link."],
      ["Keep the shared account and retain its logs for longer","A longer history still contains the same ambiguous identity."],
      ["Increase the frequency of aggregate export reports","More frequent totals cannot identify individual operators."],
      ["Ask supervisors to rotate the shared password weekly","Rotation does not attribute a particular export to an individual."]
    ], "A register of approved refunds is more useful when each event records the employee who authorised it and the time of approval.");

  item("MD-082", 8, "concept", [225,217],
    "Which pair provides two different categories of authentication factors?", 1, [
      ["A fingerprint and a facial scan","Both are biometric characteristics."],
      ["A password and a registered hardware token","The password is knowledge. The physical token is a possession. Two different categories are involved."],
      ["A password and a memorised PIN","Both are knowledge factors."],
      ["A smart card and a separate physical security token","Both are possessions."],
      ["A memorable phrase and a security question answer","Both rely on something the person knows."]
    ], "A secured door may require a personal access card and a fingerprint. Possession of the card alone is insufficient.");

  item("MD-083", 9, "scenario", [192,193],
    "A database fails at 14.00. Service resumes at 15.15 with data recovered through 13.50. The agreed limits are 90 minutes of downtime and five minutes of lost data. Which objective was missed?", 1, [
      ["Neither recovery objective","The ten-minute data loss exceeds the five minutes allowed."],
      ["The recovery point objective only","The outage lasted 75 minutes, within 90. Ten minutes of data were lost, exceeding the five-minute limit. RPO measures the tolerated loss window."],
      ["Both recovery objectives","The data loss exceeded its limit, but the outage did not."],
      ["The recovery time objective only","Service returned within the 90-minute recovery time target."],
      ["The objectives cannot be assessed without backup frequency","The actual recovery time and recovered point are already known."]
    ], "A restore completed in 40 minutes can meet a one-hour time target and still miss a two-minute data-loss target if the copy is 15 minutes old.");

  item("MD-084", 9, "scenario", [198,197],
    "A booking service is required for 1,000 hours this quarter. There were four hours of agreed exclusions outside that window and two hours of unplanned outage inside it. What was availability during the required window?", 0, [
      ["99.8%","Of the 1,000 required hours, 998 were available. Divide 998 by 1,000 and multiply by 100. The four excluded hours are outside the denominator."],
      ["98.0%","Two hours out of 1,000 represent 0.2%, not 2%."],
      ["99.2%","This would require eight lost hours inside the window."],
      ["99.6%","This subtracts only the four excluded hours."],
      ["99.4%","This subtracts all six hours, including time outside the required window."]
    ], "For a counter required to operate for 200 hours, one unavailable hour within the service window yields 99.5% availability.");

  item("MD-085", 9, "scenario", [175,193],
    "A payment system confirms that a transfer has committed. A power failure immediately follows. On restart, both the debit and credit are missing. Which transaction property has most directly failed?", 0, [
      ["Durability","After a successful commit, the changes must survive a failure. Here both halves disappeared after confirmation."],
      ["Eventual consistency","The requirement concerns persistence of a committed transaction rather than delay between replicas."],
      ["Referential integrity","The scenario identifies no broken relationship between records."],
      ["Isolation","The case gives no evidence that concurrent transactions saw intermediate results."],
      ["Atomicity","Both halves disappeared together. There is no evidence of a partial transfer."]
    ], "If a confirmed booking is absent after the primary database restarts, investigators should examine whether the commit was durably recorded.");

  item("MD-086", 9, "scenario", ["185a",191],
    "A database occupies 600 GB on a 1,000 GB volume. Operations policy reserves 20% of total capacity as free space. Net growth is 50 GB a month. After how many full months will usage first reach the policy limit?", 0, [
      ["4 months","The permitted usage is 800 GB. The remaining 200 GB of usable headroom divided by 50 GB per month gives four months."],
      ["2 months","At two months only half of the permitted headroom has been used."],
      ["5 months","At five months usage would be 850 GB, already over the limit."],
      ["3 months","At three months usage would be 750 GB, below the limit."],
      ["8 months","This uses all physical space without reserving the required 20%."]
    ], "A 500 GB volume with a 100 GB reserve and 300 GB in use can grow by another 100 GB before reaching its operating limit.");

  item("MD-087", 9, "scenario", [199,196],
    "A nightly reconciliation job meets its deadline but causes checkout response times to triple during the final trading hour. What is the most useful first diagnostic step?", 1, [
      ["Increase the number of concurrent reconciliation workers","Greater parallelism could increase competition for the constrained resource."],
      ["Compare resource waits and latency during the overlap","The problem concerns two competing workloads. Observe the overlap and identify contention before choosing a tuning action."],
      ["Rebuild every index used by the checkout application","This assumes an index problem without supporting evidence."],
      ["Measure the batch completion time for the full month","The batch already finishes on time. Its overall duration may hide the critical overlap."],
      ["Compare the average checkout time across the whole day","A daily mean can hide the final-hour slowdown."]
    ], "Slow patient lookups during a backup can be investigated by comparing storage waits and response times during and outside the backup window.");

  item("MD-088", 9, "concept", [186,184],
    "Which statement best distinguishes replication from archiving?", 4, [
      ["Replication preserves every earlier version, while archives store only current rows","A replica can propagate a deletion. Archives often retain historical material."],
      ["Archiving guarantees rapid failover, while replication guarantees historical recovery","These purposes are reversed, and either outcome requires an appropriate design."],
      ["Replication is limited to files, while archiving is limited to tables","Both methods can apply to several data representations."],
      ["Archiving keeps replicas in sync, while replication removes inactive records","These functions have been assigned to the wrong processes."],
      ["Replication distributes copies, while archiving preserves selected data over time","Replication distributes current changes for uses such as availability. Archiving preserves selected information over its required retention period."]
    ], "A live replica can take over reads if a server fails. A controlled archive can hold closed files that were removed from day-to-day systems.");

  item("MD-089", 10, "scenario", [295,312],
    "A library wants a search for “lorry” to retrieve documents indexed with “truck” and vice versa. It wants no preferred wording and no change to the stored index terms. Which tool best fits?", 0, [
      ["A search-time synonym ring","A synonym ring expands retrieval across equivalent terms without requiring a single preferred indexing term."],
      ["A controlled entry pick list","A pick list constrains future input rather than expanding searches over existing terms."],
      ["An authority list","An authority list designates a preferred term and directs variants to it."],
      ["A hierarchical taxonomy","A taxonomy groups subjects through broader and narrower categories."],
      ["A document retention schedule","A schedule governs the period for which records are kept."]
    ], "A search for “vacation” can also return documents containing “holiday” without changing either document.");

  item("MD-090", 10, "scenario", [301,302],
    "A company receives a request to preserve correspondence about a discontinued product. The records manager first needs to locate relevant email stores, shared drives, applications and their custodians. Which existing resource is most useful?", 2, [
      ["A register of published document versions","The register may exclude mailboxes and working files."],
      ["A catalogue of backup job results","Backup status does not establish the full set of live sources or their custodians."],
      ["A data map for electronic discovery","A data map inventories possible sources of electronically stored information and their custodians. It helps identify the scope of preservation."],
      ["A schedule of standard retention periods","The schedule specifies how long record classes are normally kept."],
      ["A controlled list of product names","Names can help a later search but do not identify source systems."]
    ], "An investigation of a closed office may begin with a map of former team mailboxes, archived sites and the people responsible for each.");

  item("MD-091", 10, "scenario", [249,291],
    "A procurement team removes a supplier’s name before publishing a report. The visible text is clean, but tracked changes still contain the name. Which action most directly addresses this risk?", 4, [
      ["Mark the document as a final version","A final designation does not reliably remove prior edits."],
      ["Remove the author’s access to the original folder","Folder access does not change information already embedded in a copy."],
      ["Encrypt the attachment for its intended recipient","The recipient could still see the hidden name after opening it."],
      ["Change the filename and remove the supplier logo","Renaming and cosmetic edits leave revision history intact."],
      ["Sanitise and inspect the external release copy","Hidden revisions, comments and document properties can retain sensitive content. Check the version being shared while preserving the controlled original."]
    ], "An approved public document may still carry confidential reviewer comments. Inspect the distributed copy before release.");

  item("MD-092", 10, "scenario", [311,299],
    "A policy requires case records to be kept for seven years after closure. A case opened in 2018, closed in 2022 and moved to a new repository in 2024. With no holds or other requirements, in which year does the retention period end?", 4, [
      ["2028","This counts the partial closure year as a full year."],
      ["2025","This counts from the opening date."],
      ["2031","This counts from the migration date."],
      ["2027","This allows only five years after closure."],
      ["2029","The trigger is closure. Seven years after the 2022 closure falls in 2029. Repository migration does not restart the period."]
    ], "If a contract must be retained for five years after expiry, use the expiry event even when the document was scanned much later.");

  item("MD-093", 10, "scenario", [298,309],
    "A construction team agrees to a design variation in an approved messaging channel. The exchange is the sole evidence of the approval. What should the records manager arrange?", 4, [
      ["Preserve only the latest design file","The file shows the change but may omit the authority for it."],
      ["Retain only an unsigned summary in the project folder","This loses the evidence identifying who actually approved the change."],
      ["Wait until the decision appears in a formal letter","The conversation is currently the only evidence."],
      ["Rely on the channel’s normal message expiry settings","Default expiry may conflict with the required retention period."],
      ["Declare and capture the exchange as a record","The exchange is evidence of an authorised action. Preserve the content, participants, timing and relevant context under the applicable record rules."]
    ], "An approval sent by email can be a record of a purchasing decision even if no paper form exists.");

  item("MD-094", 10, "scenario", [309,310],
    "Two engineers edited copies of the same safety manual. One copy was modified yesterday. The other was approved last week and is effective today. Which evidence should govern the copy issued to staff?", 0, [
      ["The approved revision and its effective date","A controlled document takes effect under its release process. A later modification may still be a draft."],
      ["The copy in the engineering team’s shared folder","A convenient location alone cannot establish the release status."],
      ["The highest number embedded in the filename","A filename can be changed independently of approval."],
      ["The latest file modification timestamp","Editing a document does not approve it."],
      ["The version most frequently downloaded last month","Past usage may reflect an earlier publication."]
    ], "A draft fee schedule for next year may be newer than the schedule currently authorised for customer billing.");

  item("MD-095", 11, "scenario", [30,31],
    "A research team is planning a one-year survey. Analysts want to consider retention, secondary use and disposal only after collection ends. When should these lifecycle decisions first be addressed?", 4, [
      ["When the first request for reuse arrives","The initial collection may already have limited future options."],
      ["When the storage platform needs replacement","Changing technology is independent of the data’s intended lifecycle."],
      ["When the programme’s original funding expires","Funding dates may differ from permitted use and retention periods."],
      ["When the first analytical report is published","Collection decisions and participant commitments will already have been made."],
      ["When planning the survey and its intended uses","Expected uses and end-of-life requirements influence which data to collect, how to document it and what commitments can be made to participants."]
    ], "A field project can decide in advance which identifiable records to delete and which aggregated results to preserve.");

  item("MD-096", 11, "scenario", [34,29],
    "A company has approved a business strategy to reduce failed deliveries. IT proposes buying a catalogue. Operations proposes standardising addresses. What is the best first step in developing the supporting data management strategy?", 2, [
      ["Give each department an equal share of the budget","An even split can ignore the most important dependency."],
      ["Commit to standardising every address field immediately","This assumes the root cause and scope before assessing the outcome."],
      ["Assess the data gaps that affect delivery outcomes","Start from the business outcome and identify information needs, gaps and priorities. This gives a basis for selecting and sequencing the investments."],
      ["Adopt the tool used by the largest competitor","Competitors may have different delivery processes and data gaps."],
      ["Select the initiative with the lowest acquisition cost","Low purchase cost does not establish contribution to the business goal."]
    ], "A hospital trying to reduce waiting times should understand the scheduling and arrival information it needs before procuring a new dashboard.");

  item("MD-097", 12, "scenario", [480,488],
    "A transport authority scores thousands of passenger comments. It classifies “Great, another two-hour delay” as praise because it detects the word “great”. What should the team do before using the scores to rank routes?", 0, [
      ["Validate the sentiment labels against human readings in context","Sarcasm can reverse the apparent meaning of a word. Check a representative sample against human interpretation before trusting the automated scores."],
      ["Compare the number of words in positive and negative comments","Length does not establish whether a comment expresses approval."],
      ["Assign a larger weight to frequently repeated words","Greater emphasis on isolated words may reinforce the mistake."],
      ["Remove all comments containing both praise and delay terms","Discarding mixed wording can systematically remove genuine negative experiences."],
      ["Increase the number of comments collected from each route","More observations will not cure a systematic interpretation error."]
    ], "A hotel review saying “Lovely view of the car park wall” can be misread if software assigns a positive score to the first word alone.");

  item("MD-098", 12, "scenario", [488,489],
    "A team predicts whether an invoice will be paid late. Its test results look excellent, but a reviewer notices that the model uses a collection notice sent only after the invoice is overdue. What should be done before trusting the result?", 0, [
      ["Remove future information and test on later invoices","The notice reveals the outcome after the decision point. Recreate the information available when the forecast would actually be made and evaluate on unseen later cases."],
      ["Report the model’s performance on the training records","Training results cannot establish performance on new invoices."],
      ["Randomly reorder the existing training and test rows","Reordering records cannot remove a field that reveals the future."],
      ["Increase the importance of the collection notice","This makes the evaluation more dependent on unavailable evidence."],
      ["Collect more historical invoices and retain the same fields","More examples leave the future information in every affected record."]
    ], "A model predicting missed appointments at booking time cannot use a reminder response that arrives the day before the visit.");

  item("MD-099", 13, "scenario", [61,485],
    "A transport survey about unmet travel needs recruits passengers only through an online ticketing app. Rural residents with no mobile connection rarely use it. What change most directly reduces the selection bias?", 2, [
      ["Offer a larger reward to existing app users","A stronger incentive does not reach people outside the sampling frame."],
      ["Increase the number of invitations sent within the app","More invitations repeat the same coverage gap."],
      ["Recruit outside the app as well as within it","The sampling method systematically misses members of the target population. Additional channels can give those people a chance to participate."],
      ["Remove geographic labels before analysing responses","Removing labels can make it harder to detect the missing group."],
      ["Publish a narrower confidence interval for the same sample","Greater statistical precision cannot establish representative coverage."]
    ], "An online-only consultation on internet access should also reach households that cannot get online.");

  item("MD-100", 13, "scenario", [60,59],
    "A hospital reports a fall in waiting time after changing the start of the clock from arrival at reception to completion of registration. Earlier results still use arrival. What should the analyst do before claiming improvement?", 3, [
      ["Use matching chart scales and monthly intervals","A common scale cannot align two different measures."],
      ["Increase the number of observations in the later period","More observations cannot correct a changed definition."],
      ["Compare the medians instead of the means","Both statistics would still use different starting events."],
      ["Use the same start event for both periods","The new measure excludes part of the wait. Applying a common start event separates operational change from a change in measurement. If recalculation is impossible, disclose the break in the series."],
      ["Remove the longest waits from each reporting period","Trimming values would leave the measurement change in place."]
    ], "An airline cannot fairly compare departures measured at gate closure in one year and at take-off in the next without aligning those events.");
}
