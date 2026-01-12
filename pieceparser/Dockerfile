# VERSION 1.0.0
FROM python:3.12

WORKDIR app/

COPY ./requirements.txt /tmp
RUN pip install -r /tmp/requirements.txt

CMD ["tail", "-f", "/dev/null"]
