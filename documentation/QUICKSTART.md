# Quickstart: Running CampusConnect

This guide provides the steps to set up and run the CampusConnect application locally using Conda.

### Prerequisites
- You need to have [Miniconda](https://docs.conda.io/en/latest/miniconda.html) or [Anaconda](https://www.anaconda.com/products/distribution) installed.

### Python Version
This project is built and tested with **Python 3.11.9**. The following steps will configure the correct environment for you.

### Setup Instructions

1.  **Clone the Repository (if needed):**
    If you don't have the project files, clone the repository first.
    ```bash
    git clone <repository-url>
    cd CampusConnect
    ```

2.  **Create the Conda Environment:**
    Open your terminal in the root directory of the project and run this command. It will create a local environment in a folder named `venvConda` with the correct Python version (3.11.9).
    ```bash
    conda create -p venvConda python=3.11.9 -y
    ```

3.  **Activate the Environment:**
    To use the environment, you must activate it. Replace the example path below with the **absolute path** to the `venvConda` directory on your machine.
    ```bash
    # Command for Windows
    conda activate "C:\path\to\your\project\CampusConnect\venvConda"
    ```
    After running this, your terminal prompt should change to show `(venvConda)` at the beginning.

4.  **Install Dependencies:**
    With the environment activated, run the following command to install all the necessary packages listed in the `requirements.txt` file.
    ```bash
    pip install -r requirements.txt
    ```

5.  **Run the Application:**
    Finally, start the FastAPI web server using `uvicorn`.
    ```bash
    uvicorn main:app --reload
    ```
    The `--reload` flag is very useful for development, as it automatically restarts the server whenever you save a change in the code.

### Accessing the Application
Once the server is running, you can open your web browser and navigate to:
**http://127.0.0.1:8000**