import type { ArticleTexts } from "./articleTexts.ts";
import { connectionMethods, purdueLevels } from "./articleTables.ts";

// The articles in English; see articleTexts.ts. Both languages have the same sections and blocks.
export const en: ArticleTexts = {
  scadaMesErp: {
    intro: [
      "**SCADA monitors and supervises machines and processes as they run, MES manages how work orders are carried out on the shop floor, and ERP runs business processes such as orders, inventory, purchasing and costs.** They are not rivals; they look at the same production over different time frames. So the real question is usually not which one to choose, but which data belongs in which system.",
    ],
    sections: [
      {
        title: "The three systems compared",
        blocks: [
          {
            head: ["Topic","SCADA","MES","ERP"],
            rows: [
              ["Basic question","What is the machine doing right now?","Which work order is being made, where and how?","What will be made, when and at what cost?"],
              ["Time frame","Seconds and minutes","Minutes, shifts, days","Days, weeks, months"],
              ["Typical data","Temperature, pressure, alarms, running state","Work order step, batch, good and scrap count","Orders, inventory, purchasing, costs"],
              ["Main users","Operators, maintenance","Production and quality teams","Planning, purchasing, finance"],
              [
                "First effect if it stops",
                "The process cannot be monitored on screen",
                "Tracking of work orders and batches suffers",
                "New orders and inventory postings suffer",
              ],
            ],
          },
          "The time frames are a general guide, not strict limits. Products also differ in scope: some SCADA packages offer reporting, and some ERP packages offer a module for tracking production.",
          { scene: "questions", caption: "Pick a question: which system should you ask?" },
        ],
      },
      {
        title: "How does ISA-95 draw the line?",
        blocks: [
          "ISA-95 (internationally IEC 62264) is a family of standards that defines the exchange of information between business systems and production systems. It divides functions into levels:",
          {
            list: [
              "**Levels 0-1:** The physical process, and the sensors, valves and drives that measure and influence it.",
              "**Level 2:** Monitoring and control of the process. PLCs and DCSs are at this level.",
              "**Level 3:** Management of production operations. This is where MES belongs.",
              "**Level 4:** Business planning and logistics. ERP works at this level.",
            ],
          },
          "The place of SCADA depends on the source. Many diagrams show it at Level 2, while ISA's own summary mentions it at Level 3 together with MES. This is not a contradiction: the levels classify functions, not products. The same software can have a role at two levels.",
        ],
      },
      {
        title: "Example: the journey of a work order",
        blocks: [
          "The figures are examples. A customer has ordered 1,000 parts.",
          {
            steps: [
              "**ERP** creates a work order for 1,000 parts from the sales order and sends it to MES.",
              "**MES** assigns the order to a suitable line and shift, and determines the right recipe and batch of raw material.",
              "**The PLC** runs the machine; **SCADA** shows the values and alarms. At the end of the day, the counter reads 1,040 cycles.",
              "**MES** gives these cycles a meaning: 1,000 good parts, 25 scrap parts and 15 empty cycles during setup that produced no part.",
              "**ERP** receives the result: 1,000 parts go into stock, and raw material consumption is calculated for 1,025 parts.",
            ],
          },
          "Three screens show three different figures: 1,040, 1,025 and 1,000. All three are correct, because each answers a different question. When a meeting argues about which figure is right, the reason is often that this difference was never defined.",
          { scene: "orderflow", caption: "Illustrative example: the work order goes down, the result comes back up. Take MES out and see which information is lost." },
        ],
      },
      {
        title: "Which data should belong to which system?",
        blocks: [
          "The most important decision in an integration is not the connection technology but the owner of the data. Every piece of information should have a single main source, and the other systems should read it from there. A common division looks like this:",
          {
            list: [
              "**ERP:** customer orders, bills of materials, inventory value, costs.",
              "**MES:** status of the work order on the shop floor, batch and serial number history, reasons for stops, quality results.",
              "**SCADA:** current process values, alarms, operator commands.",
            ],
          },
          "There is no need to send every temperature value to ERP. ERP gets a summary; the details stay in the layer below and can be found through a shared batch number. Fast control and safety functions must stay in the PLC and the safety hardware.",
          "As the number of systems grows, connecting them one by one becomes difficult. In that case, a [Unified Namespace](/articles/unified-namespace-explained) brings the three systems together in a common data structure.",
        ],
      },
      {
        title: "Examples from practice",
        blocks: [
          "**Traceability at the SCADA layer.** The PLC-SCADA software I developed for mixing tanks provided traceability and digitalized reporting and quality processes.",
          "**Combining shop-floor, MES and ERP data.** To find air leaks, I developed an algorithm that combines compressor pressure, live production from MES and production confirmations from SAP. The details are in my [article on predictive maintenance data](/articles/predictive-maintenance-data).",
        ],
      },
      {
        title: "Which one should you start with?",
        blocks: [
          {
            steps: [
              "**Write down the question you cannot answer.** \"Why did the machine stop?\" and \"Did this order make a profit?\" lead to different systems.",
              "**List what your current systems cover.** The module you need may already be part of software you own.",
              "**Mark the data that is carried by hand.** Every value that is written on paper or in a spreadsheet and then typed into another system points to a missing connection.",
              "**Decide who owns the data.** Production, quality, planning and IT should agree on the main source of each piece of information.",
              "**Try one line and one flow.** A good first step is sending the work order to the shop floor and returning the quantity produced.",
              "**Control the network crossings.** When office and production systems are connected, [the OT network should be segmented](/articles/ot-network-segmentation).",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "Do I need MES if I already have SCADA?", answer: "It depends on the need. If the goal is to monitor the machine and see alarms, SCADA may be enough. If work orders, batch history, operators and quality records have to be tracked together, you need MES functions." },
      { question: "Can ERP replace MES?", answer: "If the production steps are few and simple, the production module of the ERP system may be enough. If you need live machine data, detailed sequencing or traceability of single parts, a separate MES layer is usually the better fit." },
      { question: "What is the difference between a PLC and SCADA?", answer: "A PLC is the device that controls the machine directly and repeats its program continuously. SCADA is the software layer that collects and displays data from one or more PLCs and lets the operator send commands." },
      { question: "Are MES and MOM the same thing?", answer: "Not exactly. MOM (manufacturing operations management) is the general name ISA-95 gives to the functions of Level 3. Besides production, it covers maintenance, quality and inventory movements. MES is software that performs all or some of these functions." },
    ],
  },
  mqttOpcUa: {
    intro: [
      "**OPC UA is the better fit for reading data from a machine and writing values to it; MQTT is the better fit for distributing the same data to many systems.** Growing plants usually use both, because the two do not do the same job. MQTT defines how a message is carried. OPC UA also defines what the data means.",
    ],
    sections: [
      {
        title: "The basic difference: carrying and describing",
        blocks: [
          "**MQTT is a lightweight messaging protocol.** The sender publishes a message to a server (broker) under a topic name. Everyone who has subscribed to that topic receives it. The protocol does not care about the content: it carries `71.8` just as it carries a photo.",
          "**OPC UA is both a way to communicate and a data model.** The server in the machine delivers the value together with its data type, time and quality status. Alarms, historical data and functions that can be called fit into the same structure. Which of these exist depends on what the device supports.",
          { scene: "payload", caption: "Illustrative example: the same temperature arrives in two ways. Change the format of the MQTT message and see what the receiver understands." },
        ],
      },
      {
        title: "The two technologies compared",
        blocks: [
          {
            head: ["Topic","OPC UA (client-server)","MQTT"],
            rows: [
              ["How it works","The client connects to the server in the machine","Everyone connects to a broker in the middle"],
              ["Meaning of the data","Type, time and quality are defined in the standard","You define the format"],
              ["Writing to the machine","A standard function","Needs additional rules"],
              ["Alarms and history","Part of the standard","Need a separate solution"],
              ["Many receivers","Every client opens its own session","The source publishes once"],
              ["Best suited to","Between the machine and the first software layer","Between that layer and the other systems"],
            ],
          },
          "OPC UA also has a publish-subscribe model (PubSub), which can run over MQTT. The table describes the client-server use that is most common on the shop floor.",
        ],
      },
      {
        title: "What happens as the number of receivers grows?",
        blocks: [
          "If only one SCADA system reads the data of a machine, a direct OPC UA connection is enough. Once the maintenance screen, MES, reporting and an AI model want the same data, the machine has to serve each of them separately. And the number of sessions a PLC can keep open at the same time is limited.",
          "With MQTT, the load on the machine does not grow with the number of receivers. The value is published once, and the broker distributes it.",
          { scene: "readers", caption: "Change the number of systems that use the data: how does the number of connections to the machine change in the two setups?" },
        ],
      },
      {
        title: "Which one should you choose, and when?",
        blocks: [
          {
            list: [
              "**OPC UA only:** when few systems read the machine, when recipes or settings are written to it, or when alarms and quality information matter.",
              "**MQTT only:** when sensors and small devices can publish over MQTT themselves, or when the connection is weak and unstable.",
              "**Both together:** when there are different machines and many systems that use the data. A gateway reads the machine over OPC UA and publishes the value over MQTT with its name and unit.",
            ],
          },
          "The third setup is also the basis of the [Unified Namespace approach](/articles/unified-namespace-explained). In all three cases, fast control and safety functions must stay in the PLC and the safety hardware.",
        ],
      },
      {
        title: "Examples from practice",
        blocks: [
          "**Two protocols, one structure.** In a [paper](/publications/unified-namespace-mqtt-opc-ua-2024) we presented at a congress in Manisa in December 2024, we collected PLC data in a Node.js-based central structure using MQTT and OPC UA.",
          "**Where OPC UA is enough.** In the [predictive maintenance project](/projects/predictive-maintenance), the health scores produced by the measuring system are transferred to the platform over OPC UA.",
        ],
      },
      {
        title: "How to start",
        blocks: [
          {
            steps: [
              "**List the sources.** Which machines have an OPC UA server, and which do not? If there is none, a [gateway for legacy PLCs](/articles/data-from-legacy-plcs) can be used.",
              "**Count the receivers.** How many systems use the data today, and how many will in two years?",
              "**Try it with one machine.** Read a few values over OPC UA and compare them with the gauge on the shop floor.",
              "**Write down the message format.** If you are going to use MQTT, define the topic names and the fields for value, unit, time and quality at the beginning.",
              "**Set up security from the first day.** In OPC UA, choose the signed and encrypted mode and manage the certificates. In MQTT, use TLS and give every client access only to the topics it needs.",
              "**Test a lost connection.** Unplug the network cable in a planned trial. Do the screens show that the data is out of date?",
            ],
          },
        ],
      },
      {
        title: "Common mistakes",
        blocks: [
          {
            list: [
              "**Taking MQTT for a data standard.** Without a common format, every device publishes in its own language, and the disorder only moves elsewhere.",
              "**Taking a retained message for a current one.** On request, an MQTT broker keeps the last message and sends it to a new subscriber at once. Without a time in the message, a value from hours ago looks new.",
              "**Taking the delivery level for an end-to-end guarantee.** QoS in MQTT defines the delivery between a client and the broker. It does not guarantee that the data was written to the reporting database.",
              "**Leaving OPC UA in the mode without security.** A security setting that was switched off for a trial is often forgotten that way.",
              "**Opening the production network directly.** Whichever protocol you choose, [the network should be segmented](/articles/ot-network-segmentation).",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "Is MQTT faster than OPC UA?", answer: "There is no single answer. An MQTT message has little overhead, but the total time mostly depends on how often the PLC is read, on the network and on the software that processes the data. Measure it on your own machine before you decide." },
      { question: "Can OPC UA and MQTT be used on the same connection?", answer: "Yes. The PubSub part of the OPC UA standard defines how OPC UA messages are carried over MQTT. Before you use it, check that both your device and the receiving software support it." },
      { question: "What is Sparkplug, and is it necessary?", answer: "Sparkplug defines a common topic structure, message format and rules for the connection status in MQTT. Version 3.0 was published as ISO/IEC 20237:2023. It is not mandatory, but it saves you from designing much of your own format when you connect devices from different manufacturers." },
      { question: "Does MQTT need the cloud?", answer: "No. The MQTT broker can run on a computer inside the plant. A cloud connection can be added later, when it is needed." },
    ],
  },
  oee: {
    intro: [
      "**OEE (overall equipment effectiveness) is the share of planned production time that is truly turned into good products.** It is found by multiplying availability, performance and quality. An OEE of 100% means that the machine never stopped during the planned time, ran at its ideal speed and made no faulty products.",
    ],
    sections: [
      {
        title: "The three components of OEE",
        blocks: [
          {
            head: ["Component", "The question it asks", "Calculation"],
            rows: [
              ["Availability", "Did the machine run during the planned time?", "Running time / planned production time"],
              ["Performance", "Was it at its ideal speed while running?", "Ideal cycle time × total count / running time"],
              ["Quality", "How much of the output was good the first time?", "Good count / total count"],
            ],
          },
          "Tracking the three rates separately is more useful than a single OEE figure. The same 70% can come from long stops on one line and from slow running on another. The solutions are different.",
          { scene: "lines", caption: "Illustrative example: two lines with the same OEE but a different cause of loss." },
        ],
      },
      {
        title: "Example: the OEE of one shift",
        blocks: [
          "The figures are examples. The shift is 480 minutes, with a planned break of 30 minutes. The machine stopped for 60 minutes and made 351 parts, 344 of them good. The ideal cycle time is 1 minute per part.",
          {
            steps: [
              "**Planned production time:** 480 − 30 = 450 minutes.",
              "**Availability:** (450 − 60) / 450 = 86.7%.",
              "**Performance:** 1 × 351 / 390 = 90%.",
              "**Quality:** 344 / 351 = 98%.",
              "**OEE:** 0.867 × 0.90 × 0.98 = about 76.4%.",
            ],
          },
          "You can check the result with a shortcut: good count × ideal cycle time / planned production time. 344 × 1 / 450 also gives 76.4%. If the two results do not match, one of the inputs is wrong.",
          { scene: "calculator", caption: "Change the values of the example and see the OEE recalculated." },
        ],
      },
      {
        title: "Which data is needed?",
        blocks: [
          "OEE does not need hundreds of signals. For most machines, four pieces of information are enough:",
          {
            list: [
              "**Running state:** running, stopped or in fault. Mostly taken from the PLC.",
              "**Total and good count:** from a counter, a test station or MES.",
              "**Planned time:** shift plan, breaks and planned maintenance. Usually held in MES or ERP.",
              "**Ideal cycle time:** defined separately for every product.",
            ],
          },
          "If your machine is old, my [article on collecting data from legacy PLCs](/articles/data-from-legacy-plcs) explains step by step how to get these signals.",
        ],
      },
      {
        title: "Why is the reason for a stop a separate topic?",
        blocks: [
          "The PLC knows that the machine has stopped, but not always why. Stops with a fault code can be classified automatically. Reasons such as waiting for material, setup or a missing operator usually have to be entered by someone.",
          "Keep this entry simple: 6 to 8 options on the operator screen give more accurate data than a list of twenty codes. If \"Other\" has become the most used reason, the list does not fit the shop floor.",
        ],
      },
      {
        title: "Common mistakes",
        blocks: [
          {
            list: [
              "**Defining the ideal cycle time loosely.** If the time is set longer than it really is, the machine looks fast. If performance goes above 100%, the defined time is most likely wrong.",
              "**Widening the scope of planned stops.** Counting changeovers as planned raises the OEE but hides the loss. Set the rule once and do not change it.",
              "**Missing short stops.** Stops of a few seconds do not make it into manual records and look like a loss of performance. Machine data reveals them.",
              "**Averaging machines.** The OEE of machines that run for different lengths of time cannot simply be averaged. Times and counts must be added up and the OEE calculated again.",
              "**Using OEE to judge people.** When the figure becomes a means of pressure, data quality falls.",
            ],
          },
        ],
      },
      {
        title: "What is a good OEE?",
        blocks: [
          "The often quoted target of 85% does not suit every plant. A line with many product variants and a line with a single product cannot be judged by the same measure. It is sounder to compare the same line with its own past, using the same rules.",
        ],
      },
      {
        title: "Where to start?",
        blocks: [
          {
            steps: [
              "**Choose a single machine.** Preferably the bottleneck that sets the pace of the line.",
              "**Put the definitions in writing.** Production, maintenance and quality should agree on what a planned stop, the ideal cycle time and a good product are.",
              "**Only observe for two weeks.** Compare the manual records with the machine data.",
              "**Choose the largest loss.** Focus on the lowest of the three components.",
              "**Measure the result, then move on to other machines.**",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "Is MES required for OEE?", answer: "No. For a single machine, PLC data and a simple table may be enough. As the number of machines and products grows, the shift plan and product information should come from MES or ERP." },
      { question: "What is the difference between OEE and TEEP?", answer: "OEE is based on planned production time, TEEP on all calendar time. TEEP is useful for capacity decisions such as adding a shift." },
      { question: "Does output rise when OEE rises?", answer: "Only at the bottleneck machine. On other machines, a higher OEE can lead to a build-up of intermediate stock." },
    ],
  },
  segmentation: {
    intro: [
      "**Segmenting an OT network means dividing the production network into smaller zones and allowing only defined connections between them.** The aim is to keep a problem on one computer from spreading to the whole plant. The Purdue model describes how the zones are layered, and IEC 62443 how they are protected.",
    ],
    sections: [
      {
        title: "Why is a flat network risky?",
        blocks: [
          "In a flat network, the office computer, the camera, the SCADA server and the PLC share the same network. It is easy to set up, but there is no checkpoint between them. Malicious software can reach every machine from a single computer. Attacks are not the only risk: a wrongly assigned IP address or a faulty device can also affect production.",
          { scene: "spread", caption: "Illustrative example: the same malicious software in two different networks." },
        ],
      },
      {
        title: "The Purdue model: which system belongs where?",
        blocks: [
          purdueLevels.en,
          "The model is not a drawing rule but a list of questions: Who does this device have to talk to? Every connection without an answer is a candidate for closing.",
          { scene: "links", caption: "Select a connection to see which levels it passes and whether it is allowed." },
        ],
      },
      {
        title: "What does IEC 62443 add?",
        blocks: [
          "IEC 62443 works with two concepts. A **zone** is a group of devices with similar security needs. A **conduit** is a controlled connection between zones. The standard also asks for a risk assessment of every zone and a target security level.",
          "Instead of applying the same measure to the whole plant, you give the strongest protection to the most critical zone.",
        ],
      },
      {
        title: "Segmentation step by step",
        blocks: [
          {
            steps: [
              "**Take an inventory.** List every device on the network, its IP address and the person responsible. You cannot protect a device you do not know about.",
              "**Observe the traffic.** Record who talks to whom before writing rules. Rare connections, such as a month-end report, may take a few weeks to appear.",
              "**Define the zones.** Group machines that work together in the same production cell.",
              "**Place a DMZ between IT and OT.** The office network should not reach the PLC directly; data should be exchanged through the buffer zone.",
              "**Work with an allowlist.** Permit only defined connections in the firewall and block the rest.",
              "**Move cell by cell.** Make the change during a planned stop and prepare a rollback plan in advance.",
              "**Test recovery.** If you have never tried to restore from a backup, you do not know whether it works.",
            ],
          },
        ],
      },
      {
        title: "Is a VLAN enough on its own?",
        blocks: [
          "No. A VLAN separates the network logically, but it offers no protection if the traffic between VLANs passes through a router without limits. The firewall rules in between are what turn separation into security.",
          "NAT is similar. It makes it easier to run machines delivered with the same IP addresses on one network, but it is not a security measure on its own.",
        ],
      },
      {
        title: "Notes from practice",
        blocks: [
          "I led the design and commissioning of the OT network architecture in an organization with three production plants. In line with the ISA-95/Purdue model and IEC 62443, we carried out more than 80 structured cybersecurity and disaster recovery operations across VLAN segmentation, NAT and industrial firewalls.",
          "This work had two goals: data security and continuity of production. In OT, the two cannot be separated. A security measure that stops production will not last on the shop floor.",
          "Segmentation does not prevent data sharing either. Machine data can be carried to a common center through defined conduits. How that center is built is explained in my [article on the Unified Namespace](/articles/unified-namespace-explained).",
        ],
      },
      {
        title: "Common mistakes",
        blocks: [
          {
            list: [
              "**Forgetting temporary rules.** An \"allow everything\" rule opened during commissioning can stay for years. Give every rule an owner and an end date.",
              "**Leaving remote access uncontrolled.** The machine manufacturer's modem can bypass the firewall completely.",
              "**Managing OT like the office network.** An automatic update or a network scan can stop an old PLC.",
              "**Leaving the decision to IT alone.** Rules written without production and maintenance are switched off at the first fault.",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "Is it necessary in a small plant too?", answer: "Yes, but the scope can be smaller. Separating the office and production networks and controlling remote access is a good start." },
      { question: "Does production have to stop for segmentation?", answer: "Preparation and observation can be done without stopping production. If IP addresses or connections are to change, a planned stop is needed." },
      { question: "Is the Purdue model still valid in the age of cloud and IoT?", answer: "The layers are applied more flexibly today, but the basic principle still holds: every connection should have a reason and a point where it is checked." },
    ],
  },
  maintenance: {
    intro: [
      "**Starting with predictive maintenance does not take a large AI project.** A few pieces of equipment whose failure is expensive, a sensor that measures the early sign of that failure, and well-kept maintenance records are enough. For rotating equipment, vibration is usually the first choice. An AI model comes into play later, once enough data has been collected.",
    ],
    sections: [
      {
        title: "Three approaches to maintenance",
        blocks: [
          {
            head: ["Approach", "When do you intervene?", "Best suited to"],
            rows: [
              ["Reactive", "When the part fails", "Cheap, redundant and non-critical equipment"],
              ["Preventive", "After a set time or number of running hours", "Parts that wear regularly over time"],
              ["Predictive", "When a measurement points to deterioration", "Equipment that is expensive to fail and gives early signs"],
            ],
          },
          { scene: "strategies", caption: "Illustrative example: the same parts under three approaches to maintenance." },
          "The aim is not to move every machine to predictive maintenance. The three approaches are used side by side in the same plant.",
        ],
      },
      {
        title: "Which data shows what?",
        blocks: [
          {
            list: [
              "**Vibration:** bearing wear, imbalance and misalignment in motors, pumps, fans and gearboxes.",
              "**Temperature:** lubrication problems, overload or a loose electrical connection.",
              "**Motor current:** mechanical strain and load changes. Often available from the drive.",
              "**Pressure and flow:** leaks, blockages and falling pump efficiency.",
              "**Cycle time:** a cylinder or axis that is slowing down. Already in the PLC.",
              "**Maintenance records:** which part was replaced, when and why? This is the most neglected data.",
            ],
          },
          "Some of this data is probably already available in your plant. Check what the PLCs and drives hold before buying new sensors.",
        ],
      },
      {
        title: "Getting started step by step",
        blocks: [
          {
            steps: [
              "**Look at the failure history.** Rank the equipment that caused the most downtime in the last year.",
              "**Choose a failure that gives signs.** A bearing can give signs weeks in advance. An electronic board that burns out suddenly usually does not.",
              "**Define the measuring point.** Place the sensor close to the bearing, on a solid surface.",
              "**Learn what is normal.** Measure for a few weeks at different speeds, loads and products. You cannot recognize a deviation without knowing the normal state.",
              "**Start with a simple limit.** For the first alert, a limit and a trend are usually enough. The ISO 20816 series offers guidance on evaluating vibration.",
              "**Tie the alert to an action.** Who receives it, and how soon will someone look? Without an answer, the system only produces screens.",
              "**Record the result.** When the part is removed, note whether the alert was right. A future model will learn from these records.",
            ],
          },
          { scene: "threshold", caption: "Move the limit: too low gives false alerts, too high gives late ones. The values are illustrative." },
        ],
      },
      {
        title: "When is AI needed?",
        blocks: [
          "If there is a single measurement with a clear limit, a threshold is enough. Machine learning helps when several variables only make sense together, or when the normal value changes with the product.",
          "The biggest obstacle is usually not the algorithm but the lack of failure examples. A well-maintained machine may not fail even once a year. The first model therefore usually does not predict the type of failure; it points out deviations from the normal state.",
        ],
      },
      {
        title: "Examples from practice",
        blocks: [
          "**Health score.** In battery production, I brought the vibration health scores that the measuring system calculates for points such as motors and shafts into our platform over OPC UA and showed them on a machine map. Instead of a raw chart, the maintenance team sees colors for normal, warning and critical. The score does not stop the machine; the team decides when to intervene. Details are on the [project page](/projects/predictive-maintenance).",
          "**Combining different sources.** To find air leaks, I developed an algorithm that combines compressor pressure, live production from MES and production confirmations from SAP. Pressure alone was not enough, because it did not show whether consumption came from production or from a leak. Early intervention reduced the energy consumption of the compressor.",
          "**From research.** In a study in which we classified process faults with machine learning, we reached 89.5% accuracy on the Tennessee Eastman dataset, which is widely used in this field. This result belongs to that dataset. Because the data at your own site will be different, a similar rate should not be promised in advance. You can read the [abstract](/publications/fault-detection-poincare-ensemble-2021) of the study.",
        ],
      },
      {
        title: "Common mistakes",
        blocks: [
          {
            list: [
              "**Buying sensors first.** If it is not clear which failure you are looking for, the collected data is of no use.",
              "**Not recording the running state.** Low vibration on a stopped machine is not good news. Speed and load should be stored next to the measurement.",
              "**Producing too many alerts.** After a while, nobody looks at a system that often raises false alarms.",
              "**Leaving the maintenance team until last.** A technician who can tell the problem from the sound of the machine is the most valuable source when setting limits.",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "How much data is needed?", answer: "For limits and trends, a few weeks of normal operation are usually enough. A model that predicts the type of failure needs real failure examples, and collecting these can take months or years." },
      { question: "Can it be applied to old machines?", answer: "Yes. Vibration and temperature sensors can be fitted from outside, without touching the PLC." },
      { question: "How is the benefit measured?", answer: "Record the downtime avoided and the cost of urgent parts and overtime. Take unnecessary interventions caused by false alerts into account as well." },
    ],
  },
  legacyPlc: {
    intro: [
      "**Collecting data from an old PLC usually does not require replacing it.** A gateway or an OPC server is placed in between. This layer talks to the machine in its own protocol and passes the data on to higher-level systems over OPC UA or MQTT. On machines with no communication port at all, the signal is picked up from outside with an additional input module or a sensor.",
    ],
    sections: [
      {
        title: "Get to know the machine first",
        blocks: [
          "\"Legacy PLC\" does not describe a single situation. The right method depends on what the machine supports today.",
          connectionMethods.en,
          { scene: "methods", caption: "Select the state of your machine to see the suitable connection." },
          "Before going to the shop floor, collect the following for every machine: make and model of the PLC, free communication port, protocol in use, up-to-date program backup and warranty status. If there is no program backup, making one is the first task.",
        ],
      },
      {
        title: "What are OPC UA and MQTT for?",
        blocks: [
          "These two technologies do not compete; they complement each other.",
          {
            list: [
              "**OPC UA** is strong at reading data from machines. It delivers the value together with its data type, timestamp and quality status.",
              "**MQTT** is strong at distributing data to many systems. It is lightweight and separates the sender of the data from its users.",
            ],
          },
          "In a common setup, the gateway reads the machine over OPC UA or the machine's own protocol and publishes the result to the center over MQTT. How to organize that center is explained in my [article on the Unified Namespace](/articles/unified-namespace-explained).",
        ],
      },
      {
        title: "Collecting data step by step",
        blocks: [
          {
            steps: [
              "**Define the question.** Start with a single question, such as \"Why does this machine stop?\" It tells you which data you need.",
              "**Choose a few signals.** Running state, production count, alarms and one or two process values are often a good start.",
              "**Only read.** Do not give the data collection connection permission to write to the PLC.",
              "**Set the reading interval by need.** A few seconds may be enough for a furnace temperature. Reading more often than necessary can strain the communication of an old PLC.",
              "**Add meaning to the data.** A number without a unit, scale and timestamp will be misread in another system.",
              "**Prepare for interruptions.** Build a setup that stores data temporarily when the network fails and sends it later.",
              "**Verify on the shop floor.** Compare the value on the screen side by side with the gauge on the machine.",
            ],
          },
        ],
      },
      {
        title: "Example: from a raw value to meaningful data",
        blocks: [
          "In old PLCs, values are often held as unscaled integers. For example, 71.8 °C may be stored in memory as `718`. The gateway applies the scale, and the value is published together with its meaning:",
          { code: "Topic: plant/line-a/press/temperature" },
          { code: "{ \"value\": 71.8, \"unit\": \"°C\", \"time\": \"2026-01-15T08:30:00+03:00\", \"quality\": \"good\" }" },
          { scene: "value", caption: "The journey of a single value: from a raw number to reliable data." },
          "The quality information matters. When the connection is lost, a last value that stays on the screen as if it were current is more misleading than no data at all.",
        ],
      },
      {
        title: "Do not leave security for later",
        blocks: [
          "Most old PLCs have no authentication. Once a PLC is on the network, anyone on the same network can reach it.",
          { scene: "network", caption: "The same PLC in two different networks. Select one to compare." },
          {
            list: [
              "Do not expose the PLC directly to the office network or the internet. Place a gateway and a firewall in between.",
              "Segment the production network. The ISA-95/Purdue model and IEC 62443 provide a good framework.",
              "Use certificates and user authentication in OPC UA, and turn off anonymous access.",
              "In MQTT, set up TLS, user credentials and permissions per topic.",
            ],
          },
        ],
      },
      {
        title: "Examples from practice",
        blocks: [
          "**Different machines, different methods.** In a plant producing hydraulic valves, I monitored CNC machines through the Focas library and PLC-based machines over OPC UA in real time. The data was collected in a REST API-based infrastructure and kept for historical analysis.",
          "**Sometimes renewal is the right answer.** In the same plant, I renewed the old, manual panels of more than 10 machines, including a leak test unit, a rubber press, a saw and a sandblasting machine, and revised their PLC software. This also raised the automation level of the machines.",
          "**As scale grows, order matters more.** In battery production, we brought systems using OPC UA, MQTT, Kafka, Profinet, EtherNet/IP and CC-Link together in a common structure. In 2026 we added 36 new production lines and machines. Users can define their own alarms for connected machines on an OPC UA-based platform.",
        ],
      },
      {
        title: "Common mistakes",
        blocks: [
          {
            list: [
              "**Collecting everything.** Hundreds of unused signals bring maintenance work and storage costs.",
              "**Carrying tag names over as they are.** A name like `DB12.DBW4` means nothing to anyone except the person who programmed the PLC.",
              "**Neglecting timestamps.** If the clocks of two machines are not synchronized, their events cannot be put in the right order.",
              "**Experimenting during production.** Make the first connection during a planned stop, together with the maintenance team.",
            ],
          },
        ],
      },
      {
        title: "When should the PLC be renewed?",
        blocks: [
          "Adding a gateway to a PLC that has no spare parts, no program backup or frequent failures does not solve the real problem; it only postpones it. In that case, renewal is a precondition for collecting data. If the machine runs reliably, a gateway is usually faster and carries less risk.",
        ],
      },
    ],
    questions: [
      { question: "Does collecting data slow the PLC down?", answer: "When a small number of signals is read at reasonable intervals, the effect is usually negligible. Very frequent and scattered reading can slow communication on older models. Compare the cycle time before and after the connection." },
      { question: "Can the connection be made without stopping the machine?", answer: "If there is a free communication port, usually yes. If hardware is to be added or a PLC setting changed, a planned stop is needed." },
      { question: "Is the machine's warranty affected?", answer: "It can be. Especially if the PLC program or the panel is to be changed, obtain the machine manufacturer's written approval first." },
    ],
  },
  uns: {
    intro: [
      "**A Unified Namespace (UNS) is a data architecture in which the machines and software of a plant share their current data in one central place, under one common naming structure.** In classic integration, systems are connected to each other one by one. In a UNS, every system connects only to the center: it publishes its data there and takes the data it needs from there. A UNS does not replace SCADA, MES or ERP; it organizes the exchange of data between them.",
    ],
    sections: [
      {
        title: "The problem: one press, five different temperatures",
        blocks: [
          "Imagine five separate systems using the temperature of one press. One shows 71.8 °C, another 64 °C. The third reads the value in Fahrenheit, the fourth shows data from 40 minutes ago, and the fifth receives no data at all.",
          "This example is illustrative, but the cause is the same in many plants: every system takes the data over its own connection, under its own name and at its own pace. Meetings then begin not with the cause of the problem but with the question of which number is right.",
          { scene: "temperature", caption: "Illustrative example: from five different values to a single verified one. Select the first step to play it again." },
          "At the site where I worked, the problem was more basic. Machine data, test results and quality alerts could not be monitored on a shared screen, and shop-floor workflows were carried out manually. Reporting therefore took a long time. When a customer asked about the history of a single product, the answer was compiled by hand from different sources.",
        ],
      },
      {
        title: "Why does classic integration become difficult?",
        blocks: [
          "A point-to-point connection is the fastest solution for two systems. The trouble starts as the number of systems grows. If each of ten systems has to talk to all the others, 45 separate connections may be needed. With a common center, ten are enough.",
          { scene: "connections", caption: "Change the number of systems and see how the number of connections grows." },
          "Every connection has its own data format, permissions and maintenance needs. When the name of a single tag changes in a PLC, it becomes hard to predict which reports will break.",
        ],
      },
      {
        title: "The two approaches compared",
        blocks: [
          {
            head: ["Topic", "Classic integration", "Unified Namespace"],
            rows: [
              ["Connection", "Systems are connected to each other one by one", "Every system connects only to the center"],
              ["Data flow", "Mostly queried at fixed intervals", "Published when the value changes"],
              ["Naming", "Can differ in every system", "Common to the whole plant"],
              ["Adding a system", "Separate work for every source", "One connection and one set of permissions"],
              ["Access management", "Spread over the connections", "Managed centrally"],
              ["Best suited to", "A few systems that rarely change", "Many systems, and growing"],
            ],
          },
        ],
      },
      {
        title: "How does it work?",
        blocks: [
          "**1. Machine data is collected.** PLC and SCADA data is mostly read over OPC UA. For [older machines, a gateway](/articles/data-from-legacy-plcs) can be used if they do not support this protocol.",
          "**2. Data gets a name and a meaning.** The raw value \"71.8\" says nothing on its own. In the common structure, the value has an address:",
          { code: "plant/line-a/press/temperature" },
          "Its unit and time travel with it:",
          { code: "{ \"value\": 71.8, \"unit\": \"°C\", \"time\": \"2026-01-15T08:30:00+03:00\" }" },
          "**3. Data is published to the center.** The center is usually an MQTT server (broker). The source publishes the value once.",
          "**4. Systems that need it subscribe.** The maintenance screen, MES, the reporting tool and the AI model take the same value from the same address. The machine that sends the data does not need to know who uses it.",
        ],
      },
      {
        title: "What a Unified Namespace is not",
        blocks: [
          {
            list: [
              "**It is not a product.** It is an architectural approach, not a single piece of software to buy and install.",
              "**It is not just an MQTT server.** Without common naming and data ownership, the disorder only moves elsewhere.",
              "**It is not a store of historical data.** It shows the current state. History needs a separate database.",
              "**It does not replace machine control.** Real-time control and safety functions must stay in the PLC and the safety hardware.",
            ],
          },
        ],
      },
      {
        title: "Results in practice",
        blocks: [
          "In a paper we presented at a congress in Manisa in December 2024, we collected PLC data in a Node.js-based center using MQTT and OPC UA. The results we shared in the [abstract](/publications/unified-namespace-mqtt-opc-ua-2024) were:",
          {
            list: [
              "Data retrieval time fell to 126 ms.",
              "Operational efficiency rose by 19% in the production processes covered by the project.",
            ],
          },
          "The infrastructure unites SAP, MES and shop-floor equipment. Data reliability rose by 14%, and response time to customers' data requests improved by 90%. Today the infrastructure has more than 300 data channels and database connections.",
          {
            figures: [
              { metric: "19%", label: "Rise in operational efficiency" },
              { metric: "14%", label: "Rise in data reliability" },
              { metric: "90%", label: "Improvement in response time to data requests" },
              { metric: "300+", label: "Data channels and database connections" },
            ],
          },
          "These figures belong to one particular project. The result differs in every plant, depending on where it starts.",
        ],
      },
      {
        title: "Three lessons from practice",
        blocks: [
          "**One protocol is not enough.** Besides OPC UA and MQTT, the project included systems using Kafka, Profinet, EtherNet/IP and CC-Link. In a plant with machines of different ages, this variety must be taken into account from the beginning.",
          "**Network security is part of the project.** Connecting machines to a common structure also means rethinking the network. We segmented the OT network with VLANs and industrial firewalls, in line with the ISA-95/Purdue model and IEC 62443.",
          "**The scope grows step by step.** Not every machine in the plant has to be connected from the first day. In 2026 we added 36 new production lines and machines to the infrastructure; the share of connected machines reached about 26%. The infrastructure creates value before every machine is connected.",
        ],
      },
      {
        title: "When is it not needed?",
        blocks: [
          "If your plant has two or three systems and no new ones are planned, a direct connection may be simpler and sufficient. A UNS becomes valuable when the number of systems grows, when several departments use the same data, and when every new connection turns into a separate project.",
        ],
      },
      {
        title: "Where to start?",
        blocks: [
          {
            steps: [
              "**Choose a need.** \"Let's collect all the data\" is not a goal. \"Let's see the deviation at the press within the same shift\" is.",
              "**Define the naming structure.** Agree on the order of plant, line, machine and measurement together with production, maintenance and IT.",
              "**Start with a single line.** Connect a few machines and compare the values with the gauges on the shop floor.",
              "**Segment the network from the start.** Separate the production network from the office network; the ISA-95/Purdue model and IEC 62443 provide a good framework.",
              "**Measure the result, then expand.** Take the structure that reached its goal to the other lines.",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "Do existing SCADA or MES systems have to be replaced?", answer: "No. A Unified Namespace does not replace these systems; it organizes the exchange of data between them." },
      { question: "MQTT or OPC UA?", answer: "Most of the time, both are used together. OPC UA is strong at reading data from machines, MQTT at distributing it to many systems." },
      { question: "Is the cloud mandatory?", answer: "No. The center can run on a server inside the plant. The cloud is added when it is needed." },
    ],
  },
};
